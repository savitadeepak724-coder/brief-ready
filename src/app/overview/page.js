"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import MessageCard from "@/components/MessageCard";
import { useWorkspace } from "@/context/WorkspaceContext";
import {
  BookmarkIcon,
  CheckIcon,
  ClockIcon,
  FlagIcon,
  SearchIcon,
} from "@/components/Icons";

const TABS = [
  { id: "missing", label: "Missing" },
  { id: "not_approved", label: "Not Approved" },
  { id: "approved", label: "Approved" },
  { id: "flagged", label: "Flag Points" },
  { id: "marked", label: "Marks" },
];

function renderHighlightedMessage(rawMessage, cards) {
  if (!rawMessage) return null;

  // Collect verified phrases with priority: flagged > marked > not_approved > approved
  const colorByState = {
    flagged: "font-bold text-red-600 underline decoration-red-300",
    marked: "font-bold text-purple-700 underline decoration-purple-300",
    not_approved: "font-bold text-amber-600 underline decoration-amber-300",
    approved: "font-bold text-green-600",
  };

  const phrases = cards
    .filter((c) => c.rawPhrase && colorByState[c.state])
    .map((c) => ({ phrase: c.rawPhrase, state: c.state }))
    .sort((a, b) => b.phrase.length - a.phrase.length);

  if (phrases.length === 0) return `“${rawMessage}”`;

  // Simple non-overlapping span tokenizer
  const ranges = [];
  const lower = rawMessage.toLowerCase();

  for (const item of phrases) {
    const pLow = item.phrase.toLowerCase();
    const idx = lower.indexOf(pLow);
    if (idx === -1) continue;
    const end = idx + item.phrase.length;
    const overlaps = ranges.some((r) => idx < r.end && end > r.start);
    if (!overlaps) {
      ranges.push({ start: idx, end, state: item.state });
    }
  }

  ranges.sort((a, b) => a.start - b.start);
  const parts = [];
  let cursor = 0;

  ranges.forEach((r, idx) => {
    if (r.start > cursor) {
      parts.push(<span key={`t-${idx}`}>{rawMessage.slice(cursor, r.start)}</span>);
    }
    parts.push(
      <span key={`h-${idx}`} className={colorByState[r.state]}>
        {rawMessage.slice(r.start, r.end)}
      </span>
    );
    cursor = r.end;
  });

  if (cursor < rawMessage.length) {
    parts.push(<span key="tail">{rawMessage.slice(cursor)}</span>);
  }

  return <>“{parts}”</>;
}

export default function OverviewPage() {
  const {
    roles,
    activeWorkspace,
    currentRole,
    globalSearch,
    updateCardState,
    addTeamCard,
    setBriefModal,
  } = useWorkspace();

  const [activeTab, setActiveTab] = useState("missing");
  const [memberFilter, setMemberFilter] = useState("ALL");
  const [localFilter, setLocalFilter] = useState("");
  const [showFullMsg, setShowFullMsg] = useState(false);

  // Add new point composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [newQuote, setNewQuote] = useState("");
  const [newType, setNewType] = useState("missing");

  const counts = useMemo(() => {
    const c = {
      missing: 0,
      not_approved: 0,
      approved: 0,
      flagged: 0,
      marked: 0,
    };
    for (const card of activeWorkspace.cards) {
      if (c[card.state] !== undefined) c[card.state] += 1;
    }
    return c;
  }, [activeWorkspace.cards]);

  const filteredCards = useMemo(() => {
    const q = `${globalSearch} ${localFilter}`.trim().toLowerCase();
    return activeWorkspace.cards.filter((card) => {
      if (card.state !== activeTab) return false;
      if (memberFilter !== "ALL" && card.role !== memberFilter) return false;
      if (q) {
        const hay = `${card.member} ${card.role} ${card.content} ${card.quote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeWorkspace.cards, activeTab, memberFilter, globalSearch, localFilter]);

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    addTeamCard({
      content: newContent,
      quote: newQuote,
      state: newType,
    });
    setActiveTab(newType);
    setNewContent("");
    setNewQuote("");
    setComposerOpen(false);
  };

  const statCards = [
    {
      id: "missing",
      title: "MISSING",
      count: counts.missing,
      tag: `${counts.missing} open`,
      footLeft: "4 members",
      footRight: "Needs answer",
      fg: "text-indigo-700",
      bg: "bg-indigo-50",
      Icon: SearchIcon,
    },
    {
      id: "not_approved",
      title: "NOT APPROVED",
      count: counts.not_approved,
      tag: "Pending",
      footLeft: "Awaiting review",
      footRight: "Open",
      fg: "text-amber-700",
      bg: "bg-amber-100",
      Icon: ClockIcon,
    },
    {
      id: "approved",
      title: "APPROVED",
      count: counts.approved,
      tag: "Confirmed",
      footLeft: "Quoted from client",
      footRight: "Traceable",
      fg: "text-green-700",
      bg: "bg-green-100",
      Icon: CheckIcon,
    },
    {
      id: "flagged",
      title: "FLAG POINTS",
      count: counts.flagged,
      tag: "High risk",
      footLeft: "Vague terms & blockers",
      footRight: "Red",
      fg: "text-red-700",
      bg: "bg-red-100",
      Icon: FlagIcon,
    },
    {
      id: "marked",
      title: "MARKS",
      count: counts.marked,
      tag: "Ask first",
      footLeft: "Priority questions",
      footRight: "Priority",
      fg: "text-purple-700",
      bg: "bg-purple-100",
      Icon: BookmarkIcon,
    },
  ];

  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              WORKSPACE · {activeWorkspace.name}
            </p>
            <h1 className="text-[28px] font-bold text-slate-900">Overview</h1>
            <p className="text-sm text-slate-500">
              What’s missing in the client’s message — reviewed and decided by the whole
              team.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setComposerOpen((v) => !v)}
              className="px-3.5 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100"
            >
              + Add point as {currentRole}
            </button>
            <button
              type="button"
              onClick={() => setBriefModal({ open: true, tab: "brief" })}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Generate brief
            </button>
            <button
              type="button"
              onClick={() => setBriefModal({ open: true, tab: "questions" })}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Copy client questions
            </button>
          </div>
        </div>

        {/* Add New Missing / Flagged Point Composer */}
        {composerOpen ? (
          <form
            onSubmit={handleAddCard}
            className="rounded-[14px] bg-white border-2 border-indigo-500 p-5 shadow-md space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">
                Share a point with the team as{" "}
                <span className="text-indigo-600">{currentRole}</span>
              </p>
              <div className="flex items-center gap-2 text-xs">
                {[
                  { id: "missing", label: "Missing detail" },
                  { id: "flagged", label: "Flag Point (Red border)" },
                  { id: "marked", label: "Mark (Ask first)" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNewType(opt.id)}
                    className={`px-3 py-1 rounded-full font-semibold border ${
                      newType === opt.id
                        ? opt.id === "flagged"
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">
                  What is missing, unclear, or risky?
                </label>
                <input
                  type="text"
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="e.g. Does the bakery need multilingual menu support?"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">
                  Exact phrase from client message (optional — auto-verified)
                </label>
                <input
                  type="text"
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  placeholder="e.g. It must have a menu page"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Post card to Overview
              </button>
            </div>
          </form>
        ) : null}

        {/* 5 Summary Stat Cards (matches Figma Overview Stats) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map((s) => {
            const selected = activeTab === s.id;
            const Icon = s.Icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveTab(s.id)}
                className={`text-left rounded-[14px] bg-white border transition-all overflow-hidden shadow-xs flex flex-col justify-between ${
                  selected
                    ? "border-indigo-600 ring-2 ring-indigo-500/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="p-4 space-y-3 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      {s.title}
                    </span>
                    <Icon className={`w-4 h-4 ${s.fg}`} />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[30px] font-bold text-slate-900 leading-none">
                      {s.count}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold ${s.bg} ${s.fg}`}
                    >
                      {s.tag}
                    </span>
                  </div>
                </div>
                <div className="w-full px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">{s.footLeft}</span>
                  <span className="font-semibold text-slate-900">{s.footRight}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Original Client Message Card (side-by-side / inline reference) */}
        <div className="rounded-[14px] bg-white border border-slate-200 shadow-xs px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              ORIGINAL CLIENT MESSAGE · {activeWorkspace.source} · pasted by{" "}
              {activeWorkspace.pastedBy} · {activeWorkspace.pastedAt}
            </p>
            <p
              className={`text-[15px] font-medium text-slate-800 leading-relaxed ${
                showFullMsg ? "whitespace-pre-line" : "line-clamp-3"
              }`}
            >
              {renderHighlightedMessage(
                activeWorkspace.rawMessage,
                activeWorkspace.cards
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-0.5 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-600" /> Approved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600" /> Flagged
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-600" /> Not approved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-600" /> Marked
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowFullMsg((v) => !v)}
            className="px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 shrink-0 self-start md:self-center"
          >
            {showFullMsg ? "Collapse message" : "View full message"}
          </button>
        </div>

        {/* Filter Tabs + Member Dropdown + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              const isFlag = t.id === "flagged";
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-indigo-600 text-white"
                      : isFlag
                      ? "bg-indigo-50 text-red-700 border border-red-300 hover:bg-red-50"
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
              aria-label="Filter by role member"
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
                value={localFilter}
                onChange={(e) => setLocalFilter(e.target.value)}
                placeholder="Filter by member…"
                className="pl-8 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section Subtitle */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-[11px] font-bold tracking-wider uppercase text-slate-500">
            {activeTabMeta.label.toUpperCase()} POINTS SHARED BY THE TEAM (
            {filteredCards.length})
          </p>
          <p className="text-slate-400">
            Approve = confirm · Reject = not approved · Mark = ask the client first · Flag
            = red border risk
          </p>
        </div>

        {/* 2-Column Card Grid */}
        {filteredCards.length === 0 ? (
          <div className="rounded-[14px] bg-white border border-slate-200 p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              No cards in &ldquo;{activeTabMeta.label}&rdquo; matching your current filter.
            </p>
            <p className="text-xs text-slate-500">
              Switch tabs above or click &ldquo;+ Add point as {currentRole}&rdquo; to add
              one.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCards.map((card) => (
              <MessageCard key={card.id} card={card} onAction={updateCardState} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
