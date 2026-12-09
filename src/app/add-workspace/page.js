"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { useWorkspace } from "@/context/WorkspaceContext";
import { SAMPLE_REQUESTS } from "@/lib/workspaceData";
import { CheckIcon, LockIcon } from "@/components/Icons";

const SOURCES = ["WhatsApp", "Email", "Slack", "Phone call notes", "Other"];

export default function AddWorkspacePage() {
  const router = useRouter();
  const { roles, createNewWorkspace } = useWorkspace();

  const [workspaceName, setWorkspaceName] = useState(SAMPLE_REQUESTS[0].workspaceName);
  const [clientName, setClientName] = useState(SAMPLE_REQUESTS[0].clientName);
  const [source, setSource] = useState(SAMPLE_REQUESTS[0].source);
  const [message, setMessage] = useState(SAMPLE_REQUESTS[0].message);
  const [visibleToTeam, setVisibleToTeam] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [inviteInfo, setInviteInfo] = useState("");

  const applySample = (sample) => {
    setWorkspaceName(sample.workspaceName);
    setClientName(sample.clientName);
    setSource(sample.source);
    setMessage(sample.message);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Please paste a client request message first.");
      return;
    }
    setError("");
    setSubmitting(true);
    await createNewWorkspace({
      name: workspaceName,
      clientName,
      source,
      rawMessage: message,
    });
    setSubmitting(false);
    router.push("/overview");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              WORKSPACE / NEW
            </p>
            <h1 className="text-[28px] font-bold text-slate-900">Add Workspace</h1>
            <p className="text-sm text-slate-500">
              Paste the client’s message once — every team member sees the same original
              wording and adds what’s missing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/overview")}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>

        {/* Two-column body (matches Figma Add Workspace layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Card */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 rounded-[14px] bg-white border border-slate-200 shadow-xs p-6 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-slate-700">
                  Workspace name
                </label>
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="e.g. Bakery Website"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-slate-700">
                  Client name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Sunrise Bakery — Ramesh"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Source channel pills */}
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700">
                Where did the request come from?
              </label>
              <div className="flex flex-wrap gap-2">
                {SOURCES.map((s) => {
                  const active = source === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSource(s)}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paste Client Message + Sample presets */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[13px] font-semibold text-slate-700">
                  Paste client message
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500">Try a sample:</span>
                  {SAMPLE_REQUESTS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => applySample(sample)}
                      className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium hover:bg-indigo-100"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[10px] border-[1.5px] border-indigo-600 bg-white p-4 space-y-3 focus-within:ring-2 focus-within:ring-indigo-500/30">
                <textarea
                  rows={7}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Paste the client's WhatsApp or email project request here…"
                  className="w-full resize-y text-[15px] text-slate-800 leading-relaxed focus:outline-none"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    {message.length} characters · pasted from {source}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMessage("")}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {error ? (
              <p className="text-xs font-semibold text-red-600">{error}</p>
            ) : null}

            {/* Visibility Checkbox */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={visibleToTeam}
                onClick={() => setVisibleToTeam((v) => !v)}
                className={`w-[18px] h-[18px] rounded flex items-center justify-center border transition-colors ${
                  visibleToTeam
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white border-slate-300"
                }`}
              >
                {visibleToTeam ? <CheckIcon className="w-3 h-3" /> : null}
              </button>
              <span className="text-[13px] font-medium text-slate-700">
                Visible to all 5 team members — they can add missing points in Overview
              </span>
            </label>

            {/* Form Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-3 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? "Analyzing client message…"
                  : "Create workspace & share with team"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/overview")}
                className="px-5 py-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Save draft
              </button>
            </div>
          </form>

          {/* Right Column: Team Members + What Happens Next + Privacy Banner */}
          <div className="lg:col-span-4 space-y-5">
            {/* Team Members Card */}
            <div className="rounded-[14px] bg-white border border-slate-200 shadow-xs p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Team members</h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />5 members
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {roles.map((r) => (
                  <div key={r.id} className="flex items-center gap-2.5 py-2.5">
                    <span
                      className={`w-[34px] h-[34px] rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${r.bgClass} ${r.textClass}`}
                    >
                      {r.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{r.member}</p>
                      <p className={`text-xs ${r.textClass}`}>{r.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setInviteInfo("All 5 core roles are active in this demo workspace.")
                }
                className="w-full py-2.5 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition-colors"
              >
                + Invite member
              </button>
              {inviteInfo ? (
                <p className="text-xs text-indigo-700 text-center">{inviteInfo}</p>
              ) : null}
            </div>

            {/* What Happens Next Card */}
            <div className="rounded-[14px] bg-white border border-slate-200 shadow-xs p-5 space-y-3.5">
              <h2 className="text-base font-bold text-slate-900">What happens next</h2>
              <div className="space-y-3">
                {[
                  "Team is notified and reads the original message",
                  "Each role posts missing points in Overview",
                  "Approve, reject, flag or mark every point",
                  "Copy final questions and send to the client",
                ].map((step, idx) => (
                  <div key={step} className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-[13px] font-medium text-slate-700">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Privacy Callout */}
            <div className="rounded-xl bg-green-50 border border-green-200 p-3.5 flex items-start gap-2.5">
              <LockIcon className="w-[18px] h-[18px] text-green-700 shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-green-800 leading-relaxed">
                Only your team can see this message. Nothing is sent to the client
                automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
