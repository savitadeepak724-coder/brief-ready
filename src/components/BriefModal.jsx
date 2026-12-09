"use client";

import { useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { CheckIcon, CopyIcon } from "@/components/Icons";

const BRIEF_FIELDS = [
  { key: "goal", label: "Project Goal" },
  { key: "pagesAndFeatures", label: "Confirmed Pages & Features" },
  { key: "contentOwner", label: "Content & Assets Responsibility" },
  { key: "timeline", label: "Target Deadline / Timeline" },
  { key: "budget", label: "Budget Constraint" },
  { key: "definitionOfDone", label: "Definition of Done" },
];

export default function BriefModal() {
  const {
    activeWorkspace,
    briefModal,
    setBriefModal,
    updateBriefField,
    toggleChecklistItem,
    updateChecklistItem,
    addChecklistItem,
    updateQuestion,
    addQuestion,
    saveClientAnswers,
  } = useWorkspace();

  const [newCheckText, setNewCheckText] = useState("");
  const [newQuestionText, setNewQuestionText] = useState("");
  const [copiedLabel, setCopiedLabel] = useState("");
  const [answersSaved, setAnswersSaved] = useState(false);

  if (!briefModal.open) return null;

  const activeTab = briefModal.tab || "brief";

  const buildBriefMarkdown = () => {
    const b = activeWorkspace.brief || {};
    const lines = [
      `PROJECT BRIEF — ${activeWorkspace.name} (${activeWorkspace.clientName})`,
      "==================================================",
      ...BRIEF_FIELDS.map((f) => `${f.label}: ${b[f.key] || "To be confirmed"}`),
      "",
      "DELIVERABLES CHECKLIST (Confirmed details only):",
      ...(activeWorkspace.checklist || []).map(
        (c) => `[${c.done ? "x" : " "}] ${c.text}`
      ),
    ];
    return lines.join("\n");
  };

  const buildClientQuestionsText = () => {
    const qs = activeWorkspace.questions || [];
    const approved = activeWorkspace.cards.filter((c) => c.state === "approved");
    const lines = [
      `Hi ${activeWorkspace.clientName.split("—")[1]?.trim() || "there"},`,
      "",
      `Thanks for sharing your request for "${activeWorkspace.name}". Here is what we have confirmed so far:`,
      ...approved.map((a) => `• ${a.content}`),
      "",
      "Before we finalize the quote and begin building, could you please clarify these points?",
      ...qs.map((q, i) => `${i + 1}. ${q.text}`),
      "",
      "Once confirmed, we will lock the scope and get started right away!",
    ];
    return lines.join("\n");
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(""), 2200);
    } catch {
      // ignore clipboard block
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {activeWorkspace.name} · Editable Output
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              Draft Brief, Deliverables Checklist &amp; Client Share View
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setBriefModal({ open: false, tab: "brief" })}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 flex items-center gap-2 bg-white">
          {[
            { id: "brief", label: "1. Editable Brief & Checklist" },
            { id: "questions", label: "2. Prioritized Client Questions" },
            { id: "client", label: "3. Clean Client View (No internal warnings)" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBriefModal({ open: true, tab: t.id })}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
                activeTab === t.id
                  ? "border-indigo-600 text-indigo-600 bg-indigo-50/50"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === "brief" ? (
            <>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
                <strong>No assumptions as facts:</strong> Only confirmed details from the client’s message are filled in. Unresolved items stay marked{" "}
                <span className="font-bold underline">To be confirmed</span> until the client answers. Every field below is editable.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BRIEF_FIELDS.map((f) => {
                  const val = activeWorkspace.brief?.[f.key] || "";
                  const isTbc = val.toLowerCase().includes("to be confirmed");
                  return (
                    <div key={f.key} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">
                          {f.label}
                        </label>
                        {isTbc ? (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            To be confirmed
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-green-100 text-green-700">
                            Confirmed
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={val}
                        onChange={(e) => updateBriefField(f.key, e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Editable Deliverables Checklist */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Deliverables Checklist (Editable)
                </h3>
                <div className="space-y-2">
                  {(activeWorkspace.checklist || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleChecklistItem(item.id)}
                        className="w-4 h-4 accent-indigo-600 rounded"
                      />
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => updateChecklistItem(item.id, e.target.value)}
                        className="flex-1 bg-transparent text-sm text-slate-800 focus:outline-none focus:bg-white focus:px-2 rounded"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add confirmed deliverable item…"
                    value={newCheckText}
                    onChange={(e) => setNewCheckText(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addChecklistItem(newCheckText);
                      setNewCheckText("");
                    }}
                    className="px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100"
                  >
                    + Add item
                  </button>
                </div>
              </div>
            </>
          ) : null}

          {activeTab === "questions" ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Edit, reorder priorities, or add questions before copying and sending to{" "}
                <strong>{activeWorkspace.clientName}</strong>.
              </p>
              <div className="space-y-3">
                {(activeWorkspace.questions || []).map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-3.5 bg-slate-50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-500">
                        Question #{idx + 1} · Added by {q.role}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuestion(q.id, {
                            priority: q.priority === "High" ? "Normal" : "High",
                          })
                        }
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          q.priority === "High"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {q.priority === "High" ? "Ask First (High)" : "Normal Priority"}
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={q.text}
                      onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write another question for the client…"
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    addQuestion(newQuestionText, "High");
                    setNewQuestionText("");
                  }}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  + Add Question
                </button>
              </div>
            </div>
          ) : null}

          {activeTab === "client" ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
                <strong>Clean Client View:</strong> Internal team red-flag warnings, rejections, and audit badges are hidden here. The client only sees what you confirmed and can answer the missing details directly.
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2 bg-white">
                <h3 className="text-sm font-bold text-slate-900">
                  What We Confirmed From Your Request
                </h3>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {activeWorkspace.cards
                    .filter((c) => c.state === "approved")
                    .map((c) => (
                      <li key={c.id}>{c.content}</li>
                    ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Quick Questions Needed Before We Start ({activeWorkspace.questions?.length || 0})
                </h3>
                {(activeWorkspace.questions || []).map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {q.text}
                    </p>
                    <input
                      type="text"
                      placeholder="Client types their answer here…"
                      value={q.answer || ""}
                      onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                ))}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      saveClientAnswers();
                      setAnswersSaved(true);
                      setTimeout(() => setAnswersSaved(false), 2500);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                  >
                    Submit Client Answers to Team Workspace
                  </button>
                  {answersSaved ? (
                    <span className="text-xs font-semibold text-green-700">
                      ✓ Answers added to Approved cards &amp; Activity timeline!
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Copy Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {copiedLabel ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-green-700">
                <CheckIcon className="w-4 h-4" /> {copiedLabel} copied to clipboard!
              </span>
            ) : (
              "Nothing is sent automatically — review, edit, and copy when ready."
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => copyText(buildBriefMarkdown(), "Draft Brief & Checklist")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <CopyIcon className="w-4 h-4" /> Copy Brief &amp; Checklist
            </button>
            <button
              type="button"
              onClick={() => copyText(buildClientQuestionsText(), "Client Questions")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              <CopyIcon className="w-4 h-4" /> Copy Client Questions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
