# BriefReady — Role-Based Project Brief Review Workspace

Turn messy client messages from WhatsApp or email into a clear, team-approved project brief—without presenting assumptions as facts.

## Tech Stack
- **Framework:** Next.js 15 (App Router, JavaScript `.js` / `.jsx`)
- **Styling:** Tailwind CSS 3.4 + Google Font `Inter`
- **Architecture:** Stateless `/api/analyze` Quote-Verification API + browser `localStorage` workspace persistence (zero server-side retention of confidential client messages)

## Main Routes
- `/` — **Landing Page** with Navbar (`Role` dropdown: *Product Manager, Designer, Frontend Developer, Backend Developer, Client Lead*, `Login`, `Start Demo →`), Hero preview, Features, 4-Step Workflow, and 5 Role Lenses.
- `/add-workspace` — **Add Workspace** sidebar route to paste a client's WhatsApp/Email request (or try 3 built-in sample requests) and share it with all 5 team roles.
- `/overview` — **Overview** sidebar route with 5 summary counters & tabs (`Missing`, `Not Approved`, `Approved`, `Flag Points` with red-bordered cards, `Marks`), color-highlighted original client message, member filter, team message cards (`Approve`, `Reject`, `Mark`, `Flag`), and editable Draft Brief / Deliverables Checklist / Prioritized Client Questions / Clean Client View modal.
- `/activity` — **Activity** sidebar route showing a chronological, timestamped audit log of every message, approval, rejection, red flag, and mark.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.
