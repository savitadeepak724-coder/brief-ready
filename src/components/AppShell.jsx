"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { getRoleMeta } from "@/lib/workspaceData";
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  GridIcon,
  PlusSquareIcon,
  PulseIcon,
  SearchIcon,
} from "@/components/Icons";
import BriefModal from "@/components/BriefModal";

const NAV_ITEMS = [
  { href: "/add-workspace", label: "Add Workspace", Icon: PlusSquareIcon },
  { href: "/overview", label: "Overview", Icon: GridIcon },
  { href: "/activity", label: "Activity", Icon: PulseIcon },
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const {
    roles,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    currentRole,
    setCurrentRole,
    globalSearch,
    setGlobalSearch,
    setBriefModal,
    resetDemo,
  } = useWorkspace();

  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const roleMeta = getRoleMeta(currentRole);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Left Sidebar (matches Figma 248px Sidebar component) */}
      <aside className="w-[248px] shrink-0 bg-white border-r border-slate-200 px-4 py-5 flex flex-col justify-between">
        <div className="space-y-1">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 px-1 pb-4">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-extrabold text-base flex items-center justify-center">
              B
            </span>
            <span className="text-[17px] font-bold text-slate-900">BriefReady</span>
          </Link>

          {/* Workspace Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setWsMenuOpen((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] bg-slate-50 border border-slate-200 hover:border-slate-300 text-left"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 truncate">
                  {activeWorkspace.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeWorkspace.studioName}
                </p>
              </div>
              <ChevronsUpDownIcon className="w-4 h-4 text-slate-500 shrink-0" />
            </button>

            {wsMenuOpen ? (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-1.5 space-y-1">
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      setActiveWorkspaceId(ws.id);
                      setWsMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between ${
                      ws.id === activeWorkspace.id
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{ws.name}</span>
                    <span className="text-[10px] text-slate-400 ml-2">{ws.source}</span>
                  </button>
                ))}
                <Link
                  href="/add-workspace"
                  onClick={() => setWsMenuOpen(false)}
                  className="block w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 border-t border-slate-100"
                >
                  + New workspace
                </Link>
              </div>
            ) : null}
          </div>

          {/* WORKSPACE nav section */}
          <div className="pt-5 pb-1.5 px-2">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              WORKSPACE
            </p>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map(({ href, label, Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "text-slate-700 font-medium hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      active ? "text-indigo-600" : "text-slate-500"
                    }`}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Demo workspace card + Active user */}
        <div className="space-y-3.5 pt-6">
          <div className="rounded-[10px] bg-indigo-50 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-indigo-900">
                Demo workspace
              </p>
              <button
                type="button"
                onClick={resetDemo}
                className="text-[11px] font-semibold text-indigo-600 hover:underline"
              >
                Reset
              </button>
            </div>
            <p className="text-xs text-indigo-700 leading-relaxed">
              Sample bakery request is preloaded so judges can try every step.
            </p>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <div className="w-[34px] h-[34px] rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {roleMeta.initials}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-slate-900 truncate">
                {roleMeta.member}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{roleMeta.label}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar (matches Figma 64px App Topbar) */}
        <header className="h-16 bg-white border-b border-slate-200 px-7 flex items-center justify-between gap-4 shrink-0">
          {/* Search box */}
          <div className="relative w-full max-w-[340px]">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search messages, members…"
              className="w-full h-[38px] pl-9 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold">
              Demo Session
            </span>

            {/* Live Role Switcher */}
            <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300">
              <span className="text-xs text-slate-500">Viewing as</span>
              <select
                aria-label="Viewing as role"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                className="appearance-none bg-transparent pr-5 text-[13px] font-semibold text-indigo-700 focus:outline-none cursor-pointer"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="w-4 h-4 text-slate-500 pointer-events-none -ml-4" />
            </div>

            <button
              type="button"
              onClick={() => setBriefModal({ open: true, tab: "client" })}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-[13px] font-semibold text-slate-900 hover:bg-slate-50"
            >
              Share Client View
            </button>

            <div
              title={`${roleMeta.member} (${roleMeta.label})`}
              className="w-[34px] h-[34px] rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0"
            >
              {roleMeta.initials}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-8 max-w-[1220px] w-full mx-auto">{children}</main>
      </div>

      <BriefModal />
    </div>
  );
}
