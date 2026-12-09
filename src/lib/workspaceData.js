export const ROLES = [
  {
    id: "Product Manager",
    label: "Product Manager",
    member: "Priya Singh",
    initials: "PS",
    color: "#4F46E5",
    bg: "#EEF2FF",
    textClass: "text-indigo-700",
    bgClass: "bg-indigo-100",
    dotClass: "bg-indigo-600",
    description:
      "Owns scope & priority. Approves or rejects points and sets what must be asked first.",
  },
  {
    id: "Designer",
    label: "Designer",
    member: "Riya Sharma",
    initials: "RS",
    color: "#DB2777",
    bg: "#FCE7F3",
    textClass: "text-pink-700",
    bgClass: "bg-pink-100",
    dotClass: "bg-pink-600",
    description:
      "Spots missing brand assets, style meaning of “modern”, page count and content.",
  },
  {
    id: "Frontend Developer",
    label: "Frontend Developer",
    member: "Karan Mehta",
    initials: "KM",
    color: "#0891B2",
    bg: "#CFFAFE",
    textClass: "text-cyan-700",
    bgClass: "bg-cyan-100",
    dotClass: "bg-cyan-600",
    description:
      "Asks about pages, responsiveness, animations and browser/device needs.",
  },
  {
    id: "Backend Developer",
    label: "Backend Developer",
    member: "Arjun Kumar",
    initials: "AK",
    color: "#7C3AED",
    bg: "#EDE9FE",
    textClass: "text-violet-700",
    bgClass: "bg-violet-100",
    dotClass: "bg-violet-600",
    description:
      "Flags payments, logins, data storage, hosting and integrations.",
  },
  {
    id: "Client Lead",
    label: "Client Lead",
    member: "Neha Patel",
    initials: "NP",
    color: "#EA580C",
    bg: "#FFEDD5",
    textClass: "text-orange-700",
    bgClass: "bg-orange-100",
    dotClass: "bg-orange-600",
    description:
      "Pastes the request, owns client communication and sends the final questions.",
  },
];

export function getRoleMeta(roleId) {
  return ROLES.find((r) => r.id === roleId) || ROLES[0];
}

export const SAMPLE_REQUESTS = [
  {
    id: "vague",
    label: "Vague request",
    workspaceName: "Bakery Website",
    clientName: "Sunrise Bakery — Ramesh",
    source: "WhatsApp",
    message:
      "Hi! I need a modern website for my bakery quickly.\nIt must have a menu page and an online order form.\nI will send the photos. Budget is flexible.\n\n— Ramesh, Sunrise Bakery",
  },
  {
    id: "partial",
    label: "Partial email",
    workspaceName: "FitPulse Studio Portal",
    clientName: "FitPulse Gym — Ananya",
    source: "Email",
    message:
      "Hello team, we want a clean website for our fitness studio by March 25. We definitely need a class schedule page, trainer profiles, and a trial booking form. Not sure yet about member login. Please keep it simple and mobile friendly.",
  },
  {
    id: "conflicting",
    label: "Conflicting",
    workspaceName: "NovaMart Store Redesign",
    clientName: "NovaMart — Vikram",
    source: "Slack",
    message:
      "Need a fast e-commerce store ASAP, ideally this weekend, with full product catalog, cart, UPI checkout, and admin dashboard. Keep the budget minimal—just a basic brochure budget—and we don't have product descriptions ready yet.",
  },
];

const VAGUE_DICTIONARY = [
  {
    term: "modern",
    role: "Designer",
    question:
      "What style does “modern” mean to you? Could you share 2–3 reference websites you like?",
    note: "“Modern” is subjective. Ask the client for 2–3 reference websites they like before designing.",
  },
  {
    term: "quickly",
    role: "Client Lead",
    question: "What is your exact target launch date for “quickly”?",
    note: "“Quickly” has no date attached and could break our quote and delivery schedule.",
  },
  {
    term: "asap",
    role: "Client Lead",
    question: "What exact deadline do you need for “ASAP”?",
    note: "“ASAP” is undefined — confirm a concrete calendar date before committing.",
  },
  {
    term: "simple",
    role: "Designer",
    question:
      "When you say “simple”, which pages or features should we intentionally leave out?",
    note: "“Simple” often hides unstated feature expectations. Clarify exact scope boundaries.",
  },
  {
    term: "clean",
    role: "Designer",
    question:
      "Do you have brand guidelines or 2 example websites that match the “clean” look you want?",
    note: "“Clean” is a vague visual adjective — align on concrete visual examples first.",
  },
  {
    term: "flexible",
    role: "Product Manager",
    question:
      "What approximate budget range are you comfortable with so we can size the scope?",
    note: "“Flexible” budget still needs a realistic range before selecting hosting or custom features.",
  },
  {
    term: "minimal",
    role: "Product Manager",
    question:
      "What is your maximum budget ceiling, and which features are must-have for phase 1?",
    note: "“Minimal” budget paired with custom features is a high scope-conflict risk.",
  },
  {
    term: "fast",
    role: "Frontend Developer",
    question:
      "Are you referring to fast delivery timeline or specific page-load performance targets?",
    note: "“Fast” is ambiguous — could mean turnaround speed or site performance.",
  },
];

function extractSurroundingQuote(rawText, index, matchLength) {
  const start = Math.max(0, rawText.lastIndexOf(" ", Math.max(0, index - 18)));
  const nextBreak = rawText.indexOf(".", index + matchLength);
  const nextNewline = rawText.indexOf("\n", index + matchLength);
  let end = Math.min(rawText.length, index + matchLength + 26);
  if (nextBreak !== -1 && nextBreak < end + 15) end = nextBreak;
  if (nextNewline !== -1 && nextNewline < end) end = nextNewline;
  const snippet = rawText.slice(start, end).trim().replace(/^[,.\s]+|[,.\s]+$/g, "");
  // Guarantee verbatim substring exists in rawText
  return rawText.includes(snippet) && snippet.length > 0
    ? snippet
    : rawText.slice(index, index + matchLength);
}

export function verifyQuoteInSource(rawText, quote) {
  if (!rawText || !quote) return false;
  const clean = quote.replace(/^[“"']+|[”"']+$/g, "").trim();
  return clean.length > 0 && rawText.toLowerCase().includes(clean.toLowerCase());
}

export function analyzeClientRequest(rawMessage) {
  const text = (rawMessage || "").trim();
  const lower = text.toLowerCase();
  const cards = [];
  let seq = 1;
  const nowLabel = "Just now";

  const pushCard = (state, roleId, content, quote, extra = {}) => {
    const meta = getRoleMeta(roleId);
    const cleanQuote = quote ? quote.replace(/^[“"']+|[”"']+$/g, "").trim() : "";
    const quoteVerified = cleanQuote ? verifyQuoteInSource(text, cleanQuote) : false;
    cards.push({
      id: `card-${Date.now()}-${seq++}`,
      state, // 'missing' | 'not_approved' | 'approved' | 'flagged' | 'marked'
      member: meta.member,
      role: meta.id,
      initials: meta.initials,
      content,
      quote: quoteVerified ? `“${cleanQuote}”` : "Not mentioned in client message",
      rawPhrase: quoteVerified ? cleanQuote : "",
      quoteVerified,
      time: extra.time || nowLabel,
      question: extra.question || "",
    });
  };

  // 1. Flag vague terms with exact verbatim citations
  const flaggedTerms = [];
  for (const entry of VAGUE_DICTIONARY) {
    const idx = lower.indexOf(entry.term);
    if (idx !== -1) {
      const exactWord = text.slice(idx, idx + entry.term.length);
      const phrase = extractSurroundingQuote(text, idx, entry.term.length);
      flaggedTerms.push(exactWord);
      pushCard("flagged", entry.role, entry.note, phrase, {
        question: entry.question,
      });
    }
  }

  // 2. Extract explicit confirmed deliverables / responsibilities / dates
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3 && !s.startsWith("—") && !s.startsWith("--"));

  const confirmedDeliverables = [];
  for (const sentence of sentences) {
    const sLow = sentence.toLowerCase();
    if (
      /\b(must have|need a|definitely need|will send|by [a-z]+ \d+|schedule page|menu page|order form|booking form|trainer profiles|product catalog)\b/i.test(
        sentence
      )
    ) {
      if (sLow.includes("menu page")) {
        confirmedDeliverables.push("Menu page");
        pushCard(
          "approved",
          "Client Lead",
          "Menu page is explicitly requested as a confirmed deliverable.",
          sentence
        );
      }
      if (sLow.includes("order form")) {
        confirmedDeliverables.push("Online order form");
        pushCard(
          "marked",
          "Product Manager",
          "Online order form is the core workflow — confirm order routing & payment flow first.",
          sentence,
          {
            question:
              "Should the online order form accept online payments (UPI/card) or send order details to WhatsApp/email?",
          }
        );
      }
      if (sLow.includes("will send") || sLow.includes("photos")) {
        confirmedDeliverables.push("Client supplies photos");
        pushCard(
          "approved",
          "Designer",
          "Client confirmed they will provide photos.",
          sentence
        );
      }
      if (sLow.includes("schedule page") || sLow.includes("trainer profiles") || sLow.includes("booking form")) {
        confirmedDeliverables.push(sentence);
        pushCard(
          "approved",
          "Client Lead",
          `Confirmed scope item stated by client: ${sentence}`,
          sentence
        );
      }
      const dateMatch = sentence.match(/\bby\s+([A-Z][a-z]+\s+\d{1,2}|\d{1,2}\s+[A-Z][a-z]+)\b/);
      if (dateMatch) {
        confirmedDeliverables.push(`Target date: ${dateMatch[1]}`);
        pushCard(
          "approved",
          "Product Manager",
          `Explicit target date stated: ${dateMatch[1]}.`,
          sentence
        );
      }
    }

    if (/\b(not sure|maybe|flexible|basic brochure budget)\b/i.test(sentence)) {
      pushCard(
        "not_approved",
        "Product Manager",
        `Unresolved scope point needs team & client decision before quoting: ${sentence}`,
        sentence,
        {
          question: `Could you clarify what you want to finalize regarding: "${sentence}"?`,
        }
      );
    }
  }

  // 3. Detect Missing critical decisions (never invent assumptions!)
  if (!/\b(logo|brand|color|colour|font)\b/i.test(text)) {
    pushCard(
      "missing",
      "Designer",
      "Brand colours and logo files are not mentioned. Does the client already have a logo and brand palette, or do we design them?",
      sentences[0] || "",
      {
        question:
          "Do you already have a logo and brand colours, or should branding be included in our scope?",
      }
    );
  }

  if (!/\b(by\s+[a-z]+\s+\d+|\d{1,2}\/\d{1,2}|deadline)\b/i.test(text)) {
    pushCard(
      "missing",
      "Client Lead",
      "No calendar launch date is stated. We need an exact deadline before committing a quote.",
      sentences[0] || "",
      {
        question: "By which exact calendar date do you need the website live?",
      }
    );
  }

  if (!/\b(home|about|contact|sitemap|\d+\s*pages)\b/i.test(text)) {
    pushCard(
      "missing",
      "Frontend Developer",
      "Total page list is incomplete. Confirm whether Home, About, Gallery, or Contact pages are also required.",
      sentences[1] || sentences[0] || "",
      {
        question:
          "Which exact pages should the site include (e.g., Home, About, Contact, FAQ)?",
      }
    );
  }

  if (/\b(order|checkout|booking|cart|form)\b/i.test(text) && !/\b(razorpay|stripe|whatsapp order)\b/i.test(text)) {
    pushCard(
      "missing",
      "Backend Developer",
      "Form / order handling is unspecified: does it require online payment gateway integration or email/WhatsApp notifications?",
      sentences[1] || sentences[0] || "",
      {
        question:
          "How should form submissions or orders be processed—online payment gateway or notification to WhatsApp/email?",
      }
    );
  }

  if (!/\b(copy|descriptions|text|content writer)\b/i.test(text) || /don't have .* descriptions/i.test(text)) {
    pushCard(
      "missing",
      "Product Manager",
      "Written copy ownership is missing: who will write page text, item prices, and descriptions?",
      sentences[2] || sentences[0] || "",
      {
        question:
          "Who will provide the written text, prices, and item descriptions—your team or ours?",
      }
    );
  }

  if (!/\b(hosting|domain|\.com|\.in)\b/i.test(text)) {
    pushCard(
      "missing",
      "Backend Developer",
      "Domain name and hosting responsibility are not settled in the message.",
      sentences[0] || "",
      {
        question:
          "Do you already own a domain name and hosting account, or should we set them up?",
      }
    );
  }

  // Build Draft Brief (ONLY confirmed details; unresolved = "To be confirmed")
  const hasExplicitDate = sentences.find((s) =>
    /\bby\s+([A-Z][a-z]+\s+\d{1,2}|\d{1,2}\s+[A-Z][a-z]+)\b/.test(s)
  );
  const hasExplicitBudget = sentences.find((s) => /(₹|\$|rs\.?\s*\d|\d+k\b)/i.test(s));

  const brief = {
    goal: sentences[0] ? `Client request: ${sentences[0]}` : "To be confirmed",
    pagesAndFeatures:
      confirmedDeliverables.length > 0
        ? confirmedDeliverables.join(", ") + " (additional pages: To be confirmed)"
        : "To be confirmed",
    contentOwner: /\bwill send (the )?photos\b/i.test(text)
      ? "Client provides photos; written copy & prices: To be confirmed"
      : "To be confirmed",
    timeline: hasExplicitDate ? hasExplicitDate : "To be confirmed",
    budget: hasExplicitBudget ? hasExplicitBudget : "To be confirmed",
    definitionOfDone: "To be confirmed with client before development begins",
  };

  const checklist =
    confirmedDeliverables.length > 0
      ? confirmedDeliverables.map((d, idx) => ({
          id: `chk-${idx + 1}`,
          text: d,
          confirmed: true,
          done: false,
        }))
      : [
          {
            id: "chk-1",
            text: "No explicit deliverables confirmed yet — clarify scope with client first",
            confirmed: false,
            done: false,
          },
        ];

  const questions = cards
    .filter((c) => c.question)
    .map((c, idx) => ({
      id: `q-${idx + 1}`,
      priority: c.state === "marked" || c.state === "flagged" ? "High" : "Normal",
      role: c.role,
      text: c.question,
      answer: "",
    }));

  return {
    cards,
    flaggedTerms,
    brief,
    checklist,
    questions,
  };
}

// Preloaded initial Bakery Website workspace matching our Figma screens 1:1
export const INITIAL_WORKSPACE = {
  id: "ws-bakery",
  name: "Bakery Website",
  clientName: "Sunrise Bakery — Ramesh",
  studioName: "Acme Studio · 5 members",
  source: "WhatsApp",
  pastedBy: "Neha Patel (Client Lead)",
  pastedAt: "10:20 AM",
  rawMessage:
    "Hi! I need a modern website for my bakery quickly. It must have a menu page and an online order form. I will send the photos. Budget is flexible.",
  brief: {
    goal: "Website for Sunrise Bakery (exact style & reference sites: To be confirmed)",
    pagesAndFeatures:
      "Menu page, Online order form (additional pages & payment method: To be confirmed)",
    contentOwner:
      "Client will provide bakery photos; menu text, prices & logo files: To be confirmed",
    timeline: "To be confirmed (“quickly” is not an agreed date)",
    budget: "To be confirmed (“Budget is flexible” — range needed)",
    definitionOfDone: "To be confirmed before kickoff",
  },
  checklist: [
    { id: "chk-1", text: "Menu page (Confirmed: “It must have a menu page”)", confirmed: true, done: false },
    { id: "chk-2", text: "Online order form — payment vs WhatsApp routing: To be confirmed", confirmed: true, done: false },
    { id: "chk-3", text: "Receive bakery photos from client (“I will send the photos”)", confirmed: true, done: false },
    { id: "chk-4", text: "Confirm full page list, launch date & budget range (To be confirmed)", confirmed: false, done: false },
  ],
  questions: [
    {
      id: "q-1",
      priority: "High",
      role: "Product Manager",
      text: "Does the online order form need online payment (UPI / card), or should orders be sent straight to your WhatsApp or email?",
      answer: "",
    },
    {
      id: "q-2",
      priority: "High",
      role: "Client Lead",
      text: "By which exact calendar date do you need the bakery website live?",
      answer: "",
    },
    {
      id: "q-3",
      priority: "High",
      role: "Designer",
      text: "Do you already have a logo and brand colours, and could you share 2–3 websites whose “modern” look you like?",
      answer: "",
    },
    {
      id: "q-4",
      priority: "Normal",
      role: "Frontend Developer",
      text: "Besides the menu page and order form, do you also need Home, About, Gallery, or Contact pages?",
      answer: "",
    },
    {
      id: "q-5",
      priority: "Normal",
      role: "Product Manager",
      text: "Who will provide the written menu items, prices, and descriptions, and what budget range do you have in mind?",
      answer: "",
    },
  ],
  cards: [
    // MISSING (6)
    {
      id: "c-1",
      state: "missing",
      member: "Riya Sharma",
      role: "Designer",
      initials: "RS",
      content:
        "Brand colours and logo files are not mentioned. Does the bakery already have a logo, or do we need to design one?",
      quote: "“a modern website for my bakery”",
      rawPhrase: "a modern website for my bakery",
      quoteVerified: true,
      time: "10:42 AM",
    },
    {
      id: "c-2",
      state: "missing",
      member: "Arjun Kumar",
      role: "Backend Developer",
      initials: "AK",
      content:
        "Does the online order form need online payment (UPI / card), or should orders just be sent to WhatsApp or email?",
      quote: "“an online order form”",
      rawPhrase: "an online order form",
      quoteVerified: true,
      time: "10:45 AM",
    },
    {
      id: "c-3",
      state: "missing",
      member: "Neha Patel",
      role: "Client Lead",
      initials: "NP",
      content:
        "No launch date is given. “Quickly” needs an exact date before we can send a quote.",
      quote: "“for my bakery quickly”",
      rawPhrase: "for my bakery quickly",
      quoteVerified: true,
      time: "10:46 AM",
    },
    {
      id: "c-4",
      state: "missing",
      member: "Karan Mehta",
      role: "Frontend Developer",
      initials: "KM",
      content:
        "Only the menu page is mentioned. Do they also need Home, About, Gallery or Contact pages?",
      quote: "“It must have a menu page”",
      rawPhrase: "It must have a menu page",
      quoteVerified: true,
      time: "10:49 AM",
    },
    {
      id: "c-5",
      state: "missing",
      member: "Priya Singh",
      role: "Product Manager",
      initials: "PS",
      content:
        "Photos are promised, but who writes the menu text, prices and descriptions?",
      quote: "“I will send the photos.”",
      rawPhrase: "I will send the photos.",
      quoteVerified: true,
      time: "10:51 AM",
    },
    {
      id: "c-6",
      state: "missing",
      member: "Karan Mehta",
      role: "Frontend Developer",
      initials: "KM",
      content:
        "Most customers will order from phones. Should we design mobile-first?",
      quote: "“I need a modern website”",
      rawPhrase: "I need a modern website",
      quoteVerified: true,
      time: "10:55 AM",
    },

    // NOT APPROVED (3)
    {
      id: "c-7",
      state: "not_approved",
      member: "Priya Singh",
      role: "Product Manager",
      initials: "PS",
      content:
        "Assumed 5 pages in the quote — the team has not agreed and the client never said it.",
      quote: "“It must have a menu page”",
      rawPhrase: "It must have a menu page",
      quoteVerified: true,
      time: "10:31 AM",
    },
    {
      id: "c-8",
      state: "not_approved",
      member: "Arjun Kumar",
      role: "Backend Developer",
      initials: "AK",
      content:
        "“Budget is flexible” — we still need a range before choosing hosting and payments.",
      quote: "“Budget is flexible.”",
      rawPhrase: "Budget is flexible.",
      quoteVerified: true,
      time: "10:57 AM",
    },
    {
      id: "c-9",
      state: "not_approved",
      member: "Karan Mehta",
      role: "Frontend Developer",
      initials: "KM",
      content:
        "Delivery area / pickup rules for bakery orders are still unresolved with the client.",
      quote: "“an online order form”",
      rawPhrase: "an online order form",
      quoteVerified: true,
      time: "10:56 AM",
    },

    // APPROVED (4)
    {
      id: "c-10",
      state: "approved",
      member: "Neha Patel",
      role: "Client Lead",
      initials: "NP",
      content: "Menu page is a confirmed deliverable.",
      quote: "“It must have a menu page”",
      rawPhrase: "It must have a menu page",
      quoteVerified: true,
      time: "10:52 AM",
    },
    {
      id: "c-11",
      state: "approved",
      member: "Riya Sharma",
      role: "Designer",
      initials: "RS",
      content: "Client will provide the bakery photos.",
      quote: "“I will send the photos.”",
      rawPhrase: "I will send the photos.",
      quoteVerified: true,
      time: "10:53 AM",
    },
    {
      id: "c-12",
      state: "approved",
      member: "Arjun Kumar",
      role: "Backend Developer",
      initials: "AK",
      content: "An online order form is required on the website.",
      quote: "“and an online order form”",
      rawPhrase: "and an online order form",
      quoteVerified: true,
      time: "10:54 AM",
    },
    {
      id: "c-13",
      state: "approved",
      member: "Neha Patel",
      role: "Client Lead",
      initials: "NP",
      content: "Business domain confirmed: Bakery website for Sunrise Bakery.",
      quote: "“website for my bakery”",
      rawPhrase: "website for my bakery",
      quoteVerified: true,
      time: "10:50 AM",
    },

    // FLAGGED (2) - red border cards!
    {
      id: "c-14",
      state: "flagged",
      member: "Riya Sharma",
      role: "Designer",
      initials: "RS",
      content:
        "“Modern” is vague. Ask the client for 2–3 reference websites they like.",
      quote: "“a modern website”",
      rawPhrase: "a modern website",
      quoteVerified: true,
      time: "10:47 AM",
    },
    {
      id: "c-15",
      state: "flagged",
      member: "Neha Patel",
      role: "Client Lead",
      initials: "NP",
      content:
        "“Quickly” with no date could break our quote and timeline.",
      quote: "“for my bakery quickly”",
      rawPhrase: "for my bakery quickly",
      quoteVerified: true,
      time: "10:48 AM",
    },

    // MARKS (3) - priority ask-first cards!
    {
      id: "c-16",
      state: "marked",
      member: "Priya Singh",
      role: "Product Manager",
      initials: "PS",
      content:
        "Online order form is the core feature — confirm how orders and payments work first.",
      quote: "“an online order form”",
      rawPhrase: "an online order form",
      quoteVerified: true,
      time: "10:58 AM",
    },
    {
      id: "c-17",
      state: "marked",
      member: "Riya Sharma",
      role: "Designer",
      initials: "RS",
      content: "Ask for logo and brand colours in the very first reply.",
      quote: "“my bakery”",
      rawPhrase: "my bakery",
      quoteVerified: true,
      time: "10:59 AM",
    },
    {
      id: "c-18",
      state: "marked",
      member: "Neha Patel",
      role: "Client Lead",
      initials: "NP",
      content:
        "Confirm target launch date before sharing any cost or sprint estimate.",
      quote: "“for my bakery quickly”",
      rawPhrase: "for my bakery quickly",
      quoteVerified: true,
      time: "11:00 AM",
    },
  ],
  activities: [
    {
      id: "act-1",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:58 AM",
      initials: "PS",
      member: "Priya Singh",
      role: "Product Manager",
      verb: "marked a point as important",
      text: "“Online order form is the core feature — ask about it first.”",
      type: "marks",
      badge: "Marked",
    },
    {
      id: "act-2",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:52 AM",
      initials: "NP",
      member: "Neha Patel",
      role: "Client Lead",
      verb: "approved a point",
      text: "“Menu page is confirmed” — client wrote “It must have a menu page”.",
      type: "approvals",
      badge: "Approved",
    },
    {
      id: "act-3",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:47 AM",
      initials: "RS",
      member: "Riya Sharma",
      role: "Designer",
      verb: "flagged a vague term",
      text: "“Modern” is vague — ask the client for 2–3 reference websites they like.",
      type: "flags",
      badge: "Flagged",
    },
    {
      id: "act-4",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:45 AM",
      initials: "AK",
      member: "Arjun Kumar",
      role: "Backend Developer",
      verb: "added a missing point",
      text: "Does the online order form need payments (UPI / card), or should it just send the order on WhatsApp?",
      type: "messages",
      badge: "Missing",
    },
    {
      id: "act-5",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:42 AM",
      initials: "RS",
      member: "Riya Sharma",
      role: "Designer",
      verb: "added a missing point",
      text: "Brand colours and logo files are not mentioned anywhere in the message.",
      type: "messages",
      badge: "Missing",
    },
    {
      id: "act-6",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:31 AM",
      initials: "PS",
      member: "Priya Singh",
      role: "Product Manager",
      verb: "rejected a point",
      text: "“Assume 5 pages” — not in the client message, can’t be treated as a fact.",
      type: "rejections",
      badge: "Rejected",
    },
    {
      id: "act-7",
      dayGroup: "TODAY · TUE, 9 DEC 2026",
      time: "10:20 AM",
      initials: "NP",
      member: "Neha Patel",
      role: "Client Lead",
      verb: "created the workspace and pasted the client message",
      text: "“Hi! I need a modern website for my bakery quickly…” · pasted from WhatsApp",
      type: "messages",
      badge: "Workspace",
    },
    {
      id: "act-8",
      dayGroup: "YESTERDAY · MON, 8 DEC 2026",
      time: "6:05 PM",
      initials: "NP",
      member: "Neha Patel",
      role: "Client Lead",
      verb: "invited 4 team members",
      text: "Priya (PM), Riya (Designer), Karan (Frontend) and Arjun (Backend) joined Bakery Website.",
      type: "messages",
      badge: "Team",
    },
  ],
};
