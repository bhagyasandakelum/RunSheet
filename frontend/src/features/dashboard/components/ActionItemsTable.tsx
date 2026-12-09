"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MemberActionItem } from "@/services/dashboard-service";
import { taskAssignmentService } from "@/services/task-assignment-service";
import { AssignmentStatus } from "@/types/common/enums";

export interface ActionItemsTableProps {
  items?: MemberActionItem[];
  onStatusChange?: (taskAssignmentId: string, newStatus: AssignmentStatus) => void;
}

export const ActionItemsTable: React.FC<ActionItemsTableProps> = ({
  items = [],
  onStatusChange,
}) => {
  const [localItems, setLocalItems] = useState<MemberActionItem[]>(items);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalItems(items || []);
  }, [items]);

  const handleToggleStatus = async (item: MemberActionItem) => {
    let nextStatus: AssignmentStatus = AssignmentStatus.InProgress;
    if (item.assignmentStatus === "Assigned") {
      nextStatus = AssignmentStatus.InProgress;
    } else if (item.assignmentStatus === "InProgress") {
      nextStatus = AssignmentStatus.Completed;
    } else {
      nextStatus = AssignmentStatus.Assigned;
    }

    const previousStatus = item.assignmentStatus;
    setUpdateError(null);

    setLocalItems((prev) =>
      prev.map((it) =>
        it.taskAssignmentId === item.taskAssignmentId
          ? { ...it, assignmentStatus: nextStatus }
          : it
      )
    );

    if (onStatusChange) {
      onStatusChange(item.taskAssignmentId, nextStatus);
    }

    if (item.taskAssignmentId) {
      setUpdatingId(item.taskAssignmentId);
      try {
        await taskAssignmentService.updateAssignmentStatus(item.taskAssignmentId, {
          assignmentStatus: nextStatus,
        });
      } catch (err: any) {
        setLocalItems((prev) =>
          prev.map((it) =>
            it.taskAssignmentId === item.taskAssignmentId
              ? { ...it, assignmentStatus: previousStatus }
              : it
          )
        );
        setUpdateError(
          err?.response?.data?.message || err?.message || "Failed to update task progress."
        );
      } finally {
        setUpdatingId(null);
      }
    }
  };

  const renderPriorityBadge = (priority: string) => {
    const p = (priority || "Medium").toLowerCase();
    if (p === "high" || p === "critical") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200/70 dark:border-rose-900/50">
          {priority}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
        {priority}
      </span>
    );
  };

  const renderStatusBadge = (status: string) => {
    const s = (status || "Assigned").toLowerCase();
    if (s === "completed") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
          Completed
        </span>
      );
    }
    if (s === "inprogress" || s === "in progress") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60">
          In Progress
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        Assigned
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131b2e] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          My Assigned Tasks
        </h2>

        <Link
          href="/tasks"
          className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          View All Tasks
        </Link>
      </div>

      {updateError && (
        <div className="mb-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-500/20 text-xs text-red-700 dark:text-red-300">
          {updateError}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800/80 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              <th className="pb-2.5 pr-4">Task</th>
              <th className="pb-2.5 px-3">Due</th>
              <th className="pb-2.5 px-3">Priority</th>
              <th className="pb-2.5 px-3">Status</th>
              <th className="pb-2.5 pl-3 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/80 dark:divide-slate-800/50 text-xs">
            {localItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No tasks are currently assigned to you.
                </td>
              </tr>
            ) : (
              localItems.map((item) => (
                <tr
                  key={item.taskAssignmentId}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 pr-4">
                    <Link
                      href={`/tasks/${item.taskId}`}
                      className="font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block"
                    >
                      {item.taskTitle}
                    </Link>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.location || item.teamName || "Event Task"}
                    </p>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                    {item.dueDate
                      ? new Date(item.dueDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "—"}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    {renderPriorityBadge(item.priority)}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    {renderStatusBadge(item.assignmentStatus)}
                  </td>

                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      disabled={updatingId === item.taskAssignmentId}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {item.assignmentStatus === "Completed"
                        ? "Reopen"
                        : item.assignmentStatus === "InProgress"
                        ? "Mark Done"
                        : "Start"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
