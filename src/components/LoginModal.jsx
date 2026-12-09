"use client";

import { useRouter } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function LoginModal() {
  const router = useRouter();
  const { roles, currentRole, setCurrentRole, loginModalOpen, setLoginModalOpen } =
    useWorkspace();

  if (!loginModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Role-Based Workspace Login
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Enter BriefReady Workspace
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select your team role to review, flag, or approve client message points.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLoginModalOpen(false)}
            className="text-slate-400 hover:text-slate-700 text-sm font-semibold"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2">
          {roles.map((r) => {
            const active = currentRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setCurrentRole(r.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  active
                    ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${r.bgClass} ${r.textClass}`}
                  >
                    {r.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.label}</p>
                    <p className="text-xs text-slate-500">{r.member}</p>
                  </div>
                </div>
                {active ? (
                  <span className="text-xs font-semibold text-indigo-600">Selected</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => setLoginModalOpen(false)}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginModalOpen(false);
              router.push("/overview");
            }}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            Continue as {currentRole} →
          </button>
        </div>
      </div>
    </div>
  );
}
