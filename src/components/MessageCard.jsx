"use client";

import { getRoleMeta } from "@/lib/workspaceData";
import { FlagIcon } from "@/components/Icons";

const STATE_STYLES = {
  missing: {
    badge: "Missing",
    badgeBg: "bg-indigo-50 text-indigo-700",
    dot: "bg-indigo-600",
    cardBorder: "border border-slate-200 bg-white",
    quoteBorder: "border-l-[3px] border-slate-300",
  },
  not_approved: {
    badge: "Not approved",
    badgeBg: "bg-amber-100 text-amber-800",
    dot: "bg-amber-600",
    cardBorder: "border border-slate-200 bg-white",
    quoteBorder: "border-l-[3px] border-amber-300",
  },
  approved: {
    badge: "Approved",
    badgeBg: "bg-green-100 text-green-700",
    dot: "bg-green-600",
    cardBorder: "border border-slate-200 bg-white",
    quoteBorder: "border-l-[3px] border-green-400",
  },
  flagged: {
    badge: "Flagged",
    badgeBg: "bg-red-100 text-red-700",
    dot: "bg-red-600",
    cardBorder: "border-2 border-red-600 bg-[#FFFBFB]",
    quoteBorder: "border-l-[3px] border-red-400",
  },
  marked: {
    badge: "Marked",
    badgeBg: "bg-purple-100 text-purple-700",
    dot: "bg-purple-600",
    cardBorder: "border-[1.5px] border-purple-400 bg-white",
    quoteBorder: "border-l-[3px] border-purple-300",
  },
};

export default function MessageCard({ card, onAction }) {
  const st = STATE_STYLES[card.state] || STATE_STYLES.missing;
  const roleMeta = getRoleMeta(card.role);

  return (
    <div
      className={`rounded-xl p-[18px] shadow-sm transition-all flex flex-col justify-between gap-3.5 ${st.cardBorder}`}
    >
      <div className="space-y-3.5">
        {/* Header: Member avatar + name + role + Status badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 ${roleMeta.bgClass} ${roleMeta.textClass}`}
            >
              {card.initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {card.member}
              </p>
              <p className="text-xs text-slate-500 truncate">{card.role}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${st.badgeBg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
            {st.badge}
          </span>
        </div>

        {/* Message content */}
        <p className="text-sm text-slate-800 leading-relaxed">{card.content}</p>

        {/* Verbatim Quote Box */}
        <div className={`rounded-lg bg-slate-50 px-3 py-2.5 ${st.quoteBorder}`}>
          <p className="text-[10px] font-semibold tracking-wider uppercase text-slate-500">
            FROM CLIENT MESSAGE
          </p>
          <p className="text-[13px] font-medium text-slate-700 mt-0.5">
            {card.quote}
          </p>
        </div>
      </div>

      {/* Footer: Timestamp + Approve / Reject / Mark (+ Flag) buttons */}
      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
        <span className="text-xs text-slate-400">{card.time}</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Toggle Red Flag Point"
            onClick={() =>
              onAction(card.id, card.state === "flagged" ? "missing" : "flagged")
            }
            className={`p-2 rounded-lg text-xs font-semibold transition-colors ${
              card.state === "flagged"
                ? "bg-red-600 text-white"
                : "bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <FlagIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAction(card.id, "approved")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              card.state === "approved"
                ? "bg-green-600 text-white"
                : "bg-green-100 text-green-700 hover:bg-green-200"
            }`}
          >
            Approve
          </button>
          <button
            type="button"
            onClick={() => onAction(card.id, "not_approved")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              card.state === "not_approved"
                ? "bg-red-600 text-white"
                : "bg-red-100 text-red-700 hover:bg-red-200"
            }`}
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => onAction(card.id, "marked")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              card.state === "marked"
                ? "bg-purple-700 text-white"
                : "bg-purple-100 text-purple-700 hover:bg-purple-200"
            }`}
          >
            Mark
          </button>
        </div>
      </div>
    </div>
  );
}
