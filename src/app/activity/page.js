"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { useWorkspace } from "@/context/WorkspaceContext";
import { getRoleMeta } from "@/lib/workspaceData";
import { CheckIcon, SearchIcon } from "@/components/Icons";

const EVENT_TABS = [
  { id: "all", label: "All Events" },
  { id: "messages", label: "Messages" },
  { id: "approvals", label: "Approvals" },
  { id: "rejections", label: "Rejections" },
  { id: "flags", label: "Flags" },
  { id: "marks", label: "Marks" },
];

const BADGE_STYLES = {
  Marked: {
    pill: "bg-purple-100 text-purple-700",
    dot: "bg-purple-600 ring-purple-100",
    box: "border-slate-200",
  },
  Approved: {
    pill: "bg-green-100 text-green-700",
    dot: "bg-green-600 ring-green-100",
    box: "border-slate-200",
  },
  Flagged: {
    pill: "bg-red-100 text-red-700",
    dot: "bg-red-600 ring-red-100",
    box: "border-red-300 bg-[#FFFBFB]",
  },
  Missing: {
    pill: "bg-indigo-50 text-indigo-700",
    dot: "bg-indigo-600 ring-indigo-100",
    box: "border-slate-200",
  },
  Rejected: {
    pill: "bg-red-100 text-red-700",
    dot: "bg-red-600 ring-red-100",
    box: "border-slate-200",
  },
  Workspace: {
    pill: "bg-slate-100 text-slate-700",
    dot: "bg-slate-700 ring-slate-100",
    box: "border-slate-200",
  },
  Team: {
    pill: "bg-slate-100 text-slate-700",
    dot: "bg-slate-700 ring-slate-100",
    box: "border-slate-200",
  },
};

export default function ActivityPage() {
  const { roles, activeWorkspace, globalSearch } = useWorkspace();
  const [activeType, setActiveType] = useState("all");
  const [memberFilter, setMemberFilter] = useState("ALL");
  const [actorQuery, setActorQuery] = useState("");
  const [exported, setExported] = useState(false);

  const counts = useMemo(() => {
    const c = {
      all: activeWorkspace.activities.length,
      messages: 0,
      approvals: 0,
      rejections: 0,
      flags: 0,
      marks: 0,
    };
    for (const ev of activeWorkspace.activities) {
      if (c[ev.type] !== undefined) c[ev.type] += 1;
    }
    return c;
  }, [activeWorkspace.activities]);

  const filteredEvents = useMemo(() => {
    const q = `${globalSearch} ${actorQuery}`.trim().toLowerCase();
    return activeWorkspace.activities.filter((ev) => {
      if (activeType !== "all" && ev.type !== activeType) return false;
      if (memberFilter !== "ALL" && ev.role !== memberFilter) return false;
      if (q) {
        const hay = `${ev.member} ${ev.role} ${ev.verb} ${ev.text} ${ev.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeWorkspace.activities, activeType, memberFilter, globalSearch, actorQuery]);

  // Group events chronologically by dayGroup
  const groupedEvents = useMemo(() => {
    const groups = [];
    for (const ev of filteredEvents) {
      const label = ev.dayGroup || "TODAY";
      const last = groups[groups.length - 1];
      if (!last || last.dayGroup !== label) {
        groups.push({ dayGroup: label, items: [ev] });
      } else {
        last.items.push(ev);
      }
    }
    return groups;
  }, [filteredEvents]);

  const handleExportLog = async () => {
    const lines = activeWorkspace.activities.map(
      (ev) => `[${ev.dayGroup} ${ev.time}] ${ev.member} (${ev.role}) ${ev.verb}: ${ev.text}`
    );
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setExported(true);
      setTimeout(() => setExported(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              WORKSPACE · {activeWorkspace.name}
            </p>
            <h1 className="text-[28px] font-bold text-slate-900">Activity</h1>
            <p className="text-sm text-slate-500">
              Chronological record of every message, approval, rejection, flag and mark in
              this workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportLog}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            {exported ? (
              <>
                <CheckIcon className="w-4 h-4 text-green-600" /> Copied log!
              </>
            ) : (
              "Export log"
            )}
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {EVENT_TABS.map((t) => {
              const active = activeType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveType(t.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "bg-indigo-50 text-slate-700 hover:bg-indigo-100"
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`text-xs font-bold ${
                      active ? "text-indigo-200" : "text-slate-500"
                    }`}
                  >
                    {counts[t.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter activity by member"
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-[13px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">Member: All (5)</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.member} ({r.label})
                </option>
              ))}
            </select>

            <div className="relative">
              <SearchIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={actorQuery}
                onChange={(e) => setActorQuery(e.target.value)}
                placeholder="Filter by member…"
                className="pl-8 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Timeline Card (matches Figma Activity Timeline) */}
        <div className="rounded-[14px] bg-white border border-slate-200 shadow-xs p-7 space-y-6">
          {groupedEvents.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              No activity events match your filter.
            </p>
          ) : (
            groupedEvents.map((group) => (
              <div key={group.dayGroup} className="space-y-4">
                <p className="text-[11px] font-bold tracking-widest uppercase text-slate-400">
                  {group.dayGroup}
                </p>

                <div className="space-y-0">
                  {group.items.map((ev, idx) => {
                    const isLast = idx === group.items.length - 1;
                    const roleMeta = getRoleMeta(ev.role);
                    const bStyle = BADGE_STYLES[ev.badge] || BADGE_STYLES.Workspace;

                    return (
                      <div key={ev.id} className="flex items-stretch gap-4">
                        {/* Timestamp column */}
                        <div className="w-[82px] shrink-0 pt-1">
                          <span className="text-xs font-semibold text-slate-500">
                            {ev.time}
                          </span>
                        </div>

                        {/* Vertical rail + colored dot */}
                        <div className="flex flex-col items-center pt-1.5">
                          <span
                            className={`w-3 h-3 rounded-full ring-4 shrink-0 ${bStyle.dot}`}
                          />
                          {!isLast ? (
                            <span className="w-0.5 flex-1 bg-slate-200 my-1" />
                          ) : null}
                        </div>

                        {/* Event details */}
                        <div
                          className={`flex-1 space-y-2 ${isLast ? "pb-1" : "pb-6"} min-w-0`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${roleMeta.bgClass} ${roleMeta.textClass}`}
                              >
                                {ev.initials}
                              </span>
                              <p className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">
                                  {ev.member}
                                </span>{" "}
                                {ev.verb}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${roleMeta.bgClass} ${roleMeta.textClass}`}
                              >
                                {ev.role}
                              </span>
                            </div>

                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${bStyle.pill}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  bStyle.dot.split(" ")[0]
                                }`}
                              />
                              {ev.badge}
                            </span>
                          </div>

                          <div
                            className={`rounded-lg bg-slate-50 border px-3.5 py-2.5 text-[13px] text-slate-700 ${bStyle.box}`}
                          >
                            {ev.text}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
