"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useEvent } from "@/providers/event-provider";
import {
  dashboardService,
  OrganizerDashboard,
  MemberDashboard,
} from "@/services/dashboard-service";
import {
  OrganizerHeroBanner,
  TeamPerformanceTable,
  HeroBanner,
  ActionItemsTable,
  MyTeamCard,
  ActiveEventCard,
} from "@/features/dashboard";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/common/page-loader";
import { invitationService } from "@/services/invitation-service";
import { Invitation } from "@/types/common/entities";

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    events,
    selectedEventId,
    selectedEvent,
    userTeamName,
    isOrganizer: isActualOrganizer,
    isLoading: isEventsLoading,
    setSelectedEventId,
    refreshEvents,
  } = useEvent();

  const [viewMode, setViewMode] = useState<"organizer" | "member">("member");

  const [organizerData, setOrganizerData] = useState<OrganizerDashboard | null>(null);
  const [memberData, setMemberData] = useState<MemberDashboard | null>(null);
  const [pendingInvitations, setPendingInvitations] = useState<Invitation[]>([]);
  const [isAcceptingInviteId, setIsAcceptingInviteId] = useState<string | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkPendingInvitations = useCallback(async () => {
    try {
      const invs = await invitationService.getMyInvitations();
      const pending = (invs || []).filter((i) => i.status === "Pending");
      setPendingInvitations(pending);
    } catch {
      // Ignore background check failure
    }
  }, []);

  useEffect(() => {
    checkPendingInvitations();
  }, [checkPendingInvitations]);

  useEffect(() => {
    setViewMode(isActualOrganizer ? "organizer" : "member");
  }, [isActualOrganizer, selectedEventId]);

  const loadDashboardData = useCallback(async () => {
    if (!selectedEventId) {
      setOrganizerData(null);
      setMemberData(null);
      setIsLoadingDashboard(false);
      return;
    }

    try {
      setIsLoadingDashboard(true);
      setError(null);

      const requests: [
        Promise<OrganizerDashboard | null>,
        Promise<MemberDashboard | null>
      ] = [
        isActualOrganizer
          ? dashboardService.getOrganizerDashboard(selectedEventId)
          : Promise.resolve(null),
        dashboardService.getMemberDashboard(),
      ];

      const [orgRes, memRes] = await Promise.allSettled(requests);

      if (orgRes.status === "fulfilled") {
        setOrganizerData(orgRes.value);
      } else {
        setOrganizerData(null);
      }

      if (memRes.status === "fulfilled") {
        setMemberData(memRes.value);
      } else {
        setMemberData(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to load dashboard data.");
    } finally {
      setIsLoadingDashboard(false);
    }
  }, [selectedEventId, isActualOrganizer]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleQuickAccept = async (invitation: Invitation) => {
    try {
      setIsAcceptingInviteId(invitation.invitationId);
      await invitationService.acceptInvitation(invitation.invitationId);
      await refreshEvents();
      setSelectedEventId(invitation.eventId);
      await checkPendingInvitations();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to accept invitation.");
    } finally {
      setIsAcceptingInviteId(null);
    }
  };

  if (isEventsLoading) {
    return <PageLoader />;
  }

  // Empty State: 0 Events
  if (events.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 space-y-6">
        {pendingInvitations.length > 0 && (
          <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                  {pendingInvitations.length} Pending Event Invitation{pendingInvitations.length > 1 ? "s" : ""}
                </h3>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                  Accept an invitation below to join the event workspace and view your team and tasks.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {pendingInvitations.map((inv) => (
                <div
                  key={inv.invitationId}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#131B2E] border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {inv.eventName || "Event"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Invited by {inv.organizerName || "Organizer"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="primary"
                      isLoading={isAcceptingInviteId === inv.invitationId}
                      onClick={() => handleQuickAccept(inv)}
                    >
                      Accept &amp; Join
                    </Button>
                    <Link href="/invitations">
                      <Button size="sm" variant="secondary">
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-8 text-center bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800/80 rounded-xl space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#44D944]/15 border border-[#44D944]/25 text-emerald-700 dark:text-[#44D944] flex items-center justify-center mx-auto">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              No events created yet
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Create your first event to organize teams, invite participants, and assign tasks with deadlines.
            </p>
          </div>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <Link href="/events/create">
              <Button variant="primary" size="md">
                + Create Event
              </Button>
            </Link>
            <Link href="/invitations">
              <Button variant="outline" size="md">
                Check Invitations
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userName = user ? `${user.firstName} ${user.lastName}` : "User";

  const eventSummary = organizerData?.eventSummary;
  const taskSummary = organizerData?.taskSummary;
  const teamList = organizerData?.teamSummary || [];
  const criticalTasks = organizerData?.criticalTasks || [];

  const eventName = selectedEvent?.eventName || eventSummary?.eventName || "Event";
  const venue = selectedEvent?.venue || eventSummary?.venue || "Venue not specified";

  let daysRemaining = 0;
  if (selectedEvent?.startDate) {
    const diffTime = new Date(selectedEvent.startDate).getTime() - new Date().getTime();
    daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  } else if (eventSummary?.daysRemaining !== undefined) {
    daysRemaining = eventSummary.daysRemaining;
  }

  const organizerMetrics = {
    teamsCount: eventSummary?.totalTeams ?? 0,
    membersCount: eventSummary?.totalMembers ?? 0,
    totalTasks: eventSummary?.totalTasks ?? 0,
    completedTasks: taskSummary?.completedTasks ?? 0,
    completionPercentage: taskSummary?.completedPercentage ?? 0,
    overdueTasks: taskSummary?.overdueTasks ?? 0,
  };

  const statusDistribution = {
    pending: taskSummary?.pendingTasks ?? 0,
    inProgress: taskSummary?.inProgressTasks ?? 0,
  };

  const teamsPerformanceData = teamList.map((t) => ({
    teamId: t.teamId,
    teamName: t.teamName,
    leaderName: t.leaderName || "Unassigned",
    memberCount: t.memberCount,
    completedTasks: t.completedTasks,
    totalTasks: t.totalTasks,
    completionPercentage: t.completionPercentage,
    status:
      t.status ||
      (t.completionPercentage >= 100
        ? ("Completed" as const)
        : t.completionPercentage >= 70
        ? ("On Track" as const)
        : ("At Risk" as const)),
  }));

  const memberUserName = user?.firstName || "Member";
  const memberTeamName = userTeamName || memberData?.profile?.team || "Event Member";
  const memberEventName = selectedEvent?.eventName || memberData?.activeEvent?.eventName || "Event";

  const memberStats = {
    assigned: memberData?.taskSummary?.assigned ?? 0,
    completed: memberData?.taskSummary?.completed ?? 0,
    pending: memberData?.taskSummary?.pending ?? 0,
    overdue: memberData?.taskSummary?.overdue ?? 0,
  };

  const memberNotifications = (memberData?.notifications || []).slice(0, 4);

  return (
    <div className="space-y-5 pb-12">
      {/* Role Perspective Switcher (only shown when user is the Organizer of the active event) */}
      {isActualOrganizer && (
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("organizer")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "organizer"
                  ? "bg-[#44D944] text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>Organizer View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("member")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "member"
                  ? "bg-[#44D944] text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>My Tasks View</span>
            </button>
          </div>
        </div>
      )}

      {/* Pending Invitations Banner */}
      {pendingInvitations.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <svg className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="font-semibold text-amber-900 dark:text-amber-200">
              You have {pendingInvitations.length} pending event invitation{pendingInvitations.length > 1 ? "s" : ""}.
            </span>
          </div>
          <Link href="/invitations">
            <Button size="sm" variant="primary">
              Review Invitations
            </Button>
          </Link>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
          <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {isLoadingDashboard ? (
        <PageLoader />
      ) : viewMode === "organizer" && isActualOrganizer ? (
        <div className="space-y-5">
          <OrganizerHeroBanner
            userName={userName}
            eventId={selectedEventId || undefined}
            eventName={eventName}
            venue={venue}
            daysRemaining={daysRemaining}
            status={selectedEvent?.status ? `${selectedEvent.status}` : "Active"}
          />

          {/* Compact Summary Strip */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 px-4 bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 dark:text-slate-400">Tasks:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {organizerMetrics.completedTasks} / {organizerMetrics.totalTasks} completed
                </span>
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  ({organizerMetrics.completionPercentage}%)
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 dark:text-slate-400">In Progress:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {statusDistribution.inProgress}
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 dark:text-slate-400">Pending:</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {statusDistribution.pending}
                </span>
              </div>
              {organizerMetrics.overdueTasks > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Overdue:</span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      {organizerMetrics.overdueTasks}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
              <span>{organizerMetrics.teamsCount} {organizerMetrics.teamsCount === 1 ? "team" : "teams"}</span>
              <span>·</span>
              <span>{organizerMetrics.membersCount} {organizerMetrics.membersCount === 1 ? "member" : "members"}</span>
            </div>
          </div>

          <TeamPerformanceTable teams={teamsPerformanceData} />

          {/* Urgent / Critical Tasks requiring attention */}
          {criticalTasks.length > 0 && (
            <div className="p-5 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Urgent &amp; Critical Tasks
                </h2>
                <Link
                  href="/tasks"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  View All Tasks
                </Link>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {criticalTasks.slice(0, 5).map((task: any, idx: number) => (
                  <div
                    key={task.taskId || idx}
                    className="py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="min-w-0">
                      {task.taskId ? (
                        <Link
                          href={`/tasks/${task.taskId}`}
                          className="font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate block"
                        >
                          {task.taskTitle}
                        </Link>
                      ) : (
                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                          {task.taskTitle}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {task.team || "Team"} ·{" "}
                        {task.dueDate
                          ? `Due ${new Date(task.dueDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}`
                          : "No due date"}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-400 font-semibold text-[11px] shrink-0">
                      {task.priority || "Critical"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <HeroBanner
            userName={memberUserName}
            teamName={memberTeamName}
            eventName={memberEventName}
          />

          {/* Compact Member Summary Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 px-4 bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400">Assigned:</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {memberStats.assigned}
              </span>
            </div>
            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400">Completed:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {memberStats.completed}
              </span>
            </div>
            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400">Pending Action:</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {memberStats.pending}
              </span>
            </div>
            {memberStats.overdue > 0 && (
              <>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Overdue:</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    {memberStats.overdue}
                  </span>
                </div>
              </>
            )}
          </div>

          <ActionItemsTable items={memberData?.actionItems || []} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <MyTeamCard team={memberData?.myTeam} />
            <ActiveEventCard event={memberData?.activeEvent} />
          </div>

          {memberNotifications.length > 0 && (
            <div className="p-5 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Recent Notifications
                </h2>
                <Link
                  href="/notifications"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Open Notification Center
                </Link>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {memberNotifications.map((n: any, idx: number) => (
                  <div key={n.notificationId || idx} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white truncate">
                        {n.title || "Notification"}
                      </p>
                      {n.message && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {n.message}
                        </p>
                      )}
                    </div>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#44D944] shrink-0 mt-1" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
