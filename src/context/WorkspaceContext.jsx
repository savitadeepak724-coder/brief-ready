"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  INITIAL_WORKSPACE,
  ROLES,
  analyzeClientRequest,
  getRoleMeta,
  verifyQuoteInSource,
} from "@/lib/workspaceData";

const STORAGE_KEY = "briefready_workspace_v1";

const WorkspaceContext = createContext(null);

function formatNowTime() {
  try {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "Just now";
  }
}

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([INITIAL_WORKSPACE]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(INITIAL_WORKSPACE.id);
  const [currentRole, setCurrentRole] = useState("Product Manager");
  const [globalSearch, setGlobalSearch] = useState("");
  const [briefModal, setBriefModal] = useState({ open: false, tab: "brief" });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.workspaces) && parsed.workspaces.length > 0) {
          setWorkspaces(parsed.workspaces);
          setActiveWorkspaceId(parsed.activeWorkspaceId || parsed.workspaces[0].id);
        }
        if (parsed.currentRole) {
          setCurrentRole(parsed.currentRole);
        }
      }
    } catch {
      // Ignore corrupted localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ workspaces, activeWorkspaceId, currentRole })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [workspaces, activeWorkspaceId, currentRole, hydrated]);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0] || INITIAL_WORKSPACE;

  const mutateActiveWorkspace = useCallback(
    (updater) => {
      setWorkspaces((prev) =>
        prev.map((ws) => (ws.id === activeWorkspace.id ? updater(ws) : ws))
      );
    },
    [activeWorkspace.id]
  );

  const updateCardState = useCallback(
    (cardId, nextState) => {
      const actor = getRoleMeta(currentRole);
      const time = formatNowTime();
      const actionMeta = {
        approved: { verb: "approved a point", type: "approvals", badge: "Approved" },
        not_approved: { verb: "rejected a point", type: "rejections", badge: "Rejected" },
        marked: { verb: "marked a point as important", type: "marks", badge: "Marked" },
        flagged: { verb: "flagged a risky or vague point", type: "flags", badge: "Flagged" },
        missing: { verb: "moved point back to missing", type: "messages", badge: "Missing" },
      }[nextState] || { verb: "updated a point", type: "messages", badge: "Updated" };

      mutateActiveWorkspace((ws) => {
        const target = ws.cards.find((c) => c.id === cardId);
        if (!target) return ws;

        const updatedCards = ws.cards.map((c) =>
          c.id === cardId ? { ...c, state: nextState, time } : c
        );

        const newActivity = {
          id: `act-${Date.now()}`,
          dayGroup: "TODAY · LIVE SESSION",
          time,
          initials: actor.initials,
          member: actor.member,
          role: actor.id,
          verb: actionMeta.verb,
          text: target.content,
          type: actionMeta.type,
          badge: actionMeta.badge,
        };

        return {
          ...ws,
          cards: updatedCards,
          activities: [newActivity, ...ws.activities],
        };
      });
    },
    [currentRole, mutateActiveWorkspace]
  );

  const addTeamCard = useCallback(
    ({ content, quote, state = "missing" }) => {
      const cleanContent = (content || "").trim();
      if (!cleanContent) return;

      const actor = getRoleMeta(currentRole);
      const time = formatNowTime();

      mutateActiveWorkspace((ws) => {
        const cleanQuote = (quote || "").replace(/^[“"']+|[”"']+$/g, "").trim();
        const isVerified = cleanQuote
          ? verifyQuoteInSource(ws.rawMessage, cleanQuote)
          : false;

        const newCard = {
          id: `c-${Date.now()}`,
          state,
          member: actor.member,
          role: actor.id,
          initials: actor.initials,
          content: cleanContent,
          quote: isVerified
            ? `“${cleanQuote}”`
            : cleanQuote
            ? `“${cleanQuote}” (unverified phrase)`
            : "Not mentioned in client message",
          rawPhrase: isVerified ? cleanQuote : "",
          quoteVerified: isVerified,
          time,
        };

        const activityType =
          state === "flagged"
            ? { verb: "flagged a vague term", type: "flags", badge: "Flagged" }
            : state === "marked"
            ? { verb: "marked a point as important", type: "marks", badge: "Marked" }
            : { verb: "added a missing point", type: "messages", badge: "Missing" };

        const newActivity = {
          id: `act-${Date.now() + 1}`,
          dayGroup: "TODAY · LIVE SESSION",
          time,
          initials: actor.initials,
          member: actor.member,
          role: actor.id,
          verb: activityType.verb,
          text: cleanContent,
          type: activityType.type,
          badge: activityType.badge,
        };

        const updatedQuestions =
          state === "missing" || state === "marked" || state === "flagged"
            ? [
                {
                  id: `q-${Date.now()}`,
                  priority: state === "marked" || state === "flagged" ? "High" : "Normal",
                  role: actor.id,
                  text: cleanContent,
                  answer: "",
                },
                ...(ws.questions || []),
              ]
            : ws.questions;

        return {
          ...ws,
          cards: [newCard, ...ws.cards],
          questions: updatedQuestions,
          activities: [newActivity, ...ws.activities],
        };
      });
    },
    [currentRole, mutateActiveWorkspace]
  );

  const createNewWorkspace = useCallback(
    async ({ name, clientName, source, rawMessage }) => {
      const actor = getRoleMeta(currentRole);
      const time = formatNowTime();
      let analysis;
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: rawMessage }),
        });
        if (res.ok) {
          analysis = await res.json();
        } else {
          analysis = analyzeClientRequest(rawMessage);
        }
      } catch {
        analysis = analyzeClientRequest(rawMessage);
      }

      const newId = `ws-${Date.now()}`;
      const previewSnippet =
        rawMessage.length > 70 ? `${rawMessage.slice(0, 70)}…` : rawMessage;

      const createdActivities = [
        ...analysis.cards.slice(0, 4).map((c, idx) => ({
          id: `act-init-${Date.now()}-${idx}`,
          dayGroup: "TODAY · LIVE SESSION",
          time,
          initials: c.initials,
          member: c.member,
          role: c.role,
          verb:
            c.state === "flagged"
              ? "flagged a vague term"
              : c.state === "approved"
              ? "confirmed a stated requirement"
              : c.state === "marked"
              ? "marked a point as important"
              : "added a missing point",
          text: c.content,
          type:
            c.state === "flagged"
              ? "flags"
              : c.state === "approved"
              ? "approvals"
              : c.state === "marked"
              ? "marks"
              : "messages",
          badge:
            c.state === "flagged"
              ? "Flagged"
              : c.state === "approved"
              ? "Approved"
              : c.state === "marked"
              ? "Marked"
              : "Missing",
        })),
        {
          id: `act-ws-${Date.now()}`,
          dayGroup: "TODAY · LIVE SESSION",
          time,
          initials: actor.initials,
          member: actor.member,
          role: actor.id,
          verb: "created the workspace and pasted the client message",
          text: `“${previewSnippet}” · pasted from ${source}`,
          type: "messages",
          badge: "Workspace",
        },
      ];

      const newWs = {
        id: newId,
        name: name.trim() || "Untitled Workspace",
        clientName: clientName.trim() || "Client",
        studioName: "Acme Studio · 5 members",
        source: source || "WhatsApp",
        pastedBy: `${actor.member} (${actor.id})`,
        pastedAt: time,
        rawMessage: rawMessage.trim(),
        brief: analysis.brief,
        checklist: analysis.checklist,
        questions: analysis.questions,
        cards: analysis.cards,
        activities: createdActivities,
      };

      setWorkspaces((prev) => [newWs, ...prev]);
      setActiveWorkspaceId(newId);
      return newId;
    },
    [currentRole]
  );

  const updateBriefField = useCallback(
    (field, value) => {
      mutateActiveWorkspace((ws) => ({
        ...ws,
        brief: { ...ws.brief, [field]: value },
      }));
    },
    [mutateActiveWorkspace]
  );

  const toggleChecklistItem = useCallback(
    (chkId) => {
      mutateActiveWorkspace((ws) => ({
        ...ws,
        checklist: ws.checklist.map((item) =>
          item.id === chkId ? { ...item, done: !item.done } : item
        ),
      }));
    },
    [mutateActiveWorkspace]
  );

  const updateChecklistItem = useCallback(
    (chkId, text) => {
      mutateActiveWorkspace((ws) => ({
        ...ws,
        checklist: ws.checklist.map((item) =>
          item.id === chkId ? { ...item, text } : item
        ),
      }));
    },
    [mutateActiveWorkspace]
  );

  const addChecklistItem = useCallback(
    (text) => {
      const clean = (text || "").trim();
      if (!clean) return;
      mutateActiveWorkspace((ws) => ({
        ...ws,
        checklist: [
          ...ws.checklist,
          { id: `chk-${Date.now()}`, text: clean, confirmed: true, done: false },
        ],
      }));
    },
    [mutateActiveWorkspace]
  );

  const updateQuestion = useCallback(
    (qId, fields) => {
      mutateActiveWorkspace((ws) => ({
        ...ws,
        questions: ws.questions.map((q) => (q.id === qId ? { ...q, ...fields } : q)),
      }));
    },
    [mutateActiveWorkspace]
  );

  const addQuestion = useCallback(
    (text, priority = "Normal") => {
      const clean = (text || "").trim();
      if (!clean) return;
      mutateActiveWorkspace((ws) => ({
        ...ws,
        questions: [
          ...ws.questions,
          {
            id: `q-${Date.now()}`,
            priority,
            role: currentRole,
            text: clean,
            answer: "",
          },
        ],
      }));
    },
    [currentRole, mutateActiveWorkspace]
  );

  const saveClientAnswers = useCallback(() => {
    const time = formatNowTime();
    mutateActiveWorkspace((ws) => {
      const answered = (ws.questions || []).filter((q) => q.answer && q.answer.trim());
      if (answered.length === 0) return ws;

      const newActivities = answered.map((q, i) => ({
        id: `act-client-${Date.now()}-${i}`,
        dayGroup: "TODAY · LIVE SESSION",
        time,
        initials: "CL",
        member: ws.clientName,
        role: "Client Lead",
        verb: "answered a clarification question",
        text: `Q: ${q.text} — Answer: “${q.answer.trim()}”`,
        type: "approvals",
        badge: "Approved",
      }));

      const newApprovedCards = answered.map((q, i) => ({
        id: `c-client-${Date.now()}-${i}`,
        state: "approved",
        member: ws.clientName,
        role: "Client Lead",
        initials: "CL",
        content: `Client answered: ${q.answer.trim()} (for: ${q.text})`,
        quote: `“${q.answer.trim()}”`,
        rawPhrase: "",
        quoteVerified: true,
        time,
      }));

      return {
        ...ws,
        cards: [...newApprovedCards, ...ws.cards],
        activities: [...newActivities, ...ws.activities],
      };
    });
  }, [mutateActiveWorkspace]);

  const resetDemo = useCallback(() => {
    setWorkspaces([INITIAL_WORKSPACE]);
    setActiveWorkspaceId(INITIAL_WORKSPACE.id);
    setCurrentRole("Product Manager");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        roles: ROLES,
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        currentRole,
        setCurrentRole,
        globalSearch,
        setGlobalSearch,
        briefModal,
        setBriefModal,
        loginModalOpen,
        setLoginModalOpen,
        updateCardState,
        addTeamCard,
        createNewWorkspace,
        updateBriefField,
        toggleChecklistItem,
        updateChecklistItem,
        addChecklistItem,
        updateQuestion,
        addQuestion,
        saveClientAnswers,
        resetDemo,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
