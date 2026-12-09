"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import {
  CheckIcon,
  ChevronDownIcon,
  FlagIcon,
  PlusSquareIcon,
  SearchIcon,
  UserIcon,
} from "@/components/Icons";

export default function LandingPage() {
  const router = useRouter();
  const { roles, setCurrentRole, setLoginModalOpen } = useWorkspace();
  const [selectedRole, setSelectedRole] = useState("");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const handleSelectRole = (roleId) => {
    setSelectedRole(roleId);
    setCurrentRole(roleId);
    setRoleMenuOpen(false);
  };

  const handleStartDemo = () => {
    if (selectedRole) {
      setCurrentRole(selectedRole);
    }
    router.push("/overview");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* NAVBAR (matches Figma Navbar 72px) */}
      <header className="h-[72px] border-b border-slate-200 bg-white sticky top-0 z-40">
        <div className="max-w-[1360px] mx-auto h-full px-6 lg:px-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-[34px] h-[34px] rounded-[9px] bg-indigo-600 text-white font-extrabold text-[17px] flex items-center justify-center">
              B
            </span>
            <span className="text-[19px] font-bold text-slate-900">BriefReady</span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How it works
            </a>
            <a href="#roles" className="hover:text-slate-900 transition-colors">
              Roles
            </a>
            <Link href="/add-workspace" className="hover:text-slate-900 transition-colors">
              Add Workspace
            </Link>
          </nav>

          {/* Right Controls: Role dropdown + Login + Start Demo */}
          <div className="flex items-center gap-3">
            {/* Custom Role Selector with Placeholder */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border-[1.5px] border-indigo-600 bg-white text-[13px] hover:bg-indigo-50/30 transition-colors"
              >
                <UserIcon className="w-4 h-4 text-slate-500" />
                <span className="text-slate-500">Role:</span>
                <span
                  className={
                    selectedRole
                      ? "font-semibold text-indigo-700"
                      : "font-medium text-slate-400"
                  }
                >
                  {selectedRole || "Select your role"}
                </span>
                <ChevronDownIcon
                  className={`w-4 h-4 text-indigo-600 transition-transform ${
                    roleMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {roleMenuOpen ? (
                <div className="absolute right-0 mt-1.5 w-60 rounded-[10px] bg-white border border-slate-200 shadow-xl p-1.5 z-50">
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    SELECT YOUR ROLE
                  </p>
                  {roles.map((r) => {
                    const active = selectedRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectRole(r.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-left transition-colors ${
                          active
                            ? "bg-indigo-50 text-indigo-700 font-semibold"
                            : "text-slate-700 font-medium hover:bg-slate-50"
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${r.dotClass}`} />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Login
            </button>

            <button
              type="button"
              onClick={handleStartDemo}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Start Demo →
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-b from-[#EDF2FF] to-white border-b border-slate-100">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-14 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-700" />
              Built for freelancers &amp; small product teams
            </span>

            <h1 className="text-4xl sm:text-[52px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Turn messy client messages into a clear,{" "}
              <span className="text-indigo-600">team-approved brief.</span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-[580px]">
              Paste a client request from WhatsApp or email into a shared workspace. Your
              product manager, designer, developers and client lead see the same message,
              flag what is missing, and approve every point before work begins — no
              guessing, no assumptions shown as facts.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartDemo}
                className="px-6 py-3.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm transition-colors"
              >
                Start Demo →
              </button>
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="px-6 py-3.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
              >
                Login to workspace
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-[13px] font-medium text-slate-600">
              {[
                "No sign-up for demo",
                "Nothing auto-sent to clients",
                "Every point cites the client’s words",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-4 h-4 text-green-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right Product Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
              {/* Browser bar */}
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-slate-500 ml-2">
                  Workspace · Bakery Website · 5 members
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Pasted message preview */}
                <div className="rounded-[10px] bg-slate-50 border border-dashed border-slate-300 p-3.5 space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    PASTED CLIENT MESSAGE · WhatsApp
                  </p>
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">
                    “Hi! I need a{" "}
                    <span className="font-bold text-amber-600">modern</span> website for
                    my bakery <span className="font-bold text-amber-600">quickly</span>.
                    It must have a{" "}
                    <span className="font-bold text-green-600">menu page</span> and an{" "}
                    <span className="font-bold text-green-600">online order form</span>.{" "}
                    <span className="font-bold text-green-600">
                      I will send the photos
                    </span>
                    .”
                  </p>
                </div>

                {/* 4 mini stat counters */}
                <div className="grid grid-cols-4 gap-2.5">
                  <div className="rounded-[10px] bg-green-50 px-3 py-2.5">
                    <p className="text-[22px] font-bold text-green-700 leading-tight">3</p>
                    <p className="text-xs font-medium text-green-700">Confirmed</p>
                  </div>
                  <div className="rounded-[10px] bg-amber-50 px-3 py-2.5">
                    <p className="text-[22px] font-bold text-amber-700 leading-tight">2</p>
                    <p className="text-xs font-medium text-amber-700">Unclear</p>
                  </div>
                  <div className="rounded-[10px] bg-indigo-50 px-3 py-2.5">
                    <p className="text-[22px] font-bold text-indigo-700 leading-tight">4</p>
                    <p className="text-xs font-medium text-indigo-700">Missing</p>
                  </div>
                  <div className="rounded-[10px] bg-red-50 px-3 py-2.5">
                    <p className="text-[22px] font-bold text-red-700 leading-tight">1</p>
                    <p className="text-xs font-medium text-red-700">Flagged</p>
                  </div>
                </div>

                {/* Sample rows */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border border-slate-200">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                        RS
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          Riya · Designer
                        </p>
                        <p className="text-[13px] font-semibold text-slate-900 truncate">
                          Missing: brand colours &amp; logo files
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                      Missing
                    </span>
                  </div>

                  {/* Red-bordered Flagged row */}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border-[1.5px] border-red-600 bg-[#FFFBFB]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                        AK
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          Arjun · Backend Dev
                        </p>
                        <p className="text-[13px] font-semibold text-slate-900 truncate">
                          Unclear: does “online order form” need payments?
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                      Flagged
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border border-slate-200">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                        NP
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          Neha · Client Lead
                        </p>
                        <p className="text-[13px] font-semibold text-slate-900 truncate">
                          Menu page confirmed in request
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                      Approved
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-slate-50 py-20 px-6 lg:px-14">
        <div className="max-w-[1360px] mx-auto space-y-11">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-[13px] font-semibold tracking-widest text-indigo-600 uppercase">
              WHY BRIEFREADY
            </p>
            <h2 className="text-3xl sm:text-[38px] font-extrabold text-slate-900 tracking-tight">
              One message. One shared truth for the whole team.
            </h2>
            <p className="text-[17px] text-slate-500 leading-relaxed">
              Freelancers and small teams lose days to vague requests. BriefReady makes
              every missing detail visible before anyone starts building.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Add a workspace",
                desc: "Paste the client’s WhatsApp or email message once. Every team member sees the same original wording.",
                iconBg: "bg-indigo-50 text-indigo-600",
                Icon: PlusSquareIcon,
              },
              {
                title: "Surface what’s missing",
                desc: "Pages, deadline, content owner, payments — each role posts the gaps they spot, quoting the client’s exact words.",
                iconBg: "bg-amber-50 text-amber-600",
                Icon: SearchIcon,
              },
              {
                title: "Approve, reject, mark",
                desc: "Review every point as a team. Nothing becomes “confirmed” until someone approves it.",
                iconBg: "bg-green-50 text-green-600",
                Icon: CheckIcon,
              },
              {
                title: "Flag the risky bits",
                desc: "Red-flag vague terms like “modern” or “ASAP” and blockers that could break the quote.",
                iconBg: "bg-red-50 text-red-600",
                Icon: FlagIcon,
              },
            ].map(({ title, desc, iconBg, Icon }) => (
              <div
                key={title}
                className="rounded-[14px] bg-white border border-slate-200 p-6 shadow-xs space-y-3.5"
              >
                <div
                  className={`w-11 h-11 rounded-[10px] flex items-center justify-center ${iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-20 px-6 lg:px-14">
        <div className="max-w-[1360px] mx-auto space-y-11">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-[13px] font-semibold tracking-widest text-indigo-600 uppercase">
              HOW IT WORKS
            </p>
            <h2 className="text-3xl sm:text-[38px] font-extrabold text-slate-900 tracking-tight">
              From pasted message to agreed brief in 4 steps
            </h2>
            <p className="text-[17px] text-slate-500 leading-relaxed">
              Built around the way small teams actually work — no integrations, just
              paste, review and copy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: "1",
                title: "Add Workspace",
                desc: "Client lead pastes the raw request and invites the team.",
                highlight: false,
              },
              {
                num: "2",
                title: "Overview",
                desc: "Each role adds missing points as cards — Missing, Not approved, Approved, Flag points, Marks.",
                highlight: true,
              },
              {
                num: "3",
                title: "Decide together",
                desc: "Approve or reject each card, flag risks in red, mark the important ones.",
                highlight: false,
              },
              {
                num: "4",
                title: "Activity & copy",
                desc: "Every action is time-stamped. Copy the final questions to send to the client.",
                highlight: false,
              },
            ].map((s) => (
              <div
                key={s.num}
                className={`rounded-[14px] p-6 border space-y-3 ${
                  s.highlight
                    ? "bg-indigo-50 border-indigo-300"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <span className="w-9 h-9 rounded-full bg-indigo-600 text-white text-[15px] font-bold flex items-center justify-center">
                  {s.num}
                </span>
                <h3 className="text-[17px] font-bold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROLES SECTION */}
      <section id="roles" className="bg-slate-50 py-20 px-6 lg:px-14">
        <div className="max-w-[1360px] mx-auto space-y-11">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-[13px] font-semibold tracking-widest text-indigo-600 uppercase">
              ROLE-BASED WORKSPACE
            </p>
            <h2 className="text-3xl sm:text-[38px] font-extrabold text-slate-900 tracking-tight">
              Every role sees the request through their own lens
            </h2>
            <p className="text-[17px] text-slate-500 leading-relaxed">
              Pick your role from the navbar. Each role brings different questions —
              together they close every gap.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setCurrentRole(r.id);
                  router.push("/overview");
                }}
                className="text-left rounded-[14px] bg-white border border-slate-200 hover:border-indigo-400 p-[22px] space-y-3 transition-all hover:shadow-md"
              >
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold ${r.bgClass} ${r.textClass}`}
                >
                  {r.initials}
                </span>
                <h3 className="text-base font-bold text-slate-900">{r.label}</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">
                  {r.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="bg-white py-16 px-6 lg:px-14">
        <div className="max-w-[1360px] mx-auto rounded-[20px] bg-gradient-to-r from-indigo-600 to-violet-600 px-8 sm:px-14 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-[30px] font-extrabold text-white">
              Try the bakery demo in 60 seconds
            </h2>
            <p className="text-base text-indigo-100">
              Preloaded workspace, five roles, zero sign-up.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="px-6 py-3.5 rounded-lg bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100"
            >
              Login
            </button>
            <button
              type="button"
              onClick={handleStartDemo}
              className="px-6 py-3.5 rounded-lg bg-indigo-100 text-indigo-800 text-sm font-semibold hover:bg-white"
            >
              Start Demo →
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 py-7 px-6 lg:px-14 mt-auto">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-extrabold text-base flex items-center justify-center">
              B
            </span>
            <span className="text-base font-bold text-white">BriefReady</span>
          </div>
          <p className="text-[13px] text-slate-400">
            Pasted messages stay in your workspace · Human approval on every point
          </p>
        </div>
      </footer>
    </div>
  );
}
