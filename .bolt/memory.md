# Project memory

## Product intent & audience

- **EcoSphere**: ESG (Environmental, Social, Governance) sustainability management platform for businesses.
- Core features: landing page with auth flows (signup/login/password reset), dashboard with sustainability metrics overview, dedicated Environmental/Social/Governance tracking pages, reports generation, gamification (badges, challenges), onboarding checklist, notifications, profile, settings, and subscription/pricing pages.
- Built-in AI copilot: chat panel, command palette (Ctrl+K), smart insights, chart rendering — powered by Supabase edge function connected to an AI service.
- Target audience: businesses needing to track and report on ESG/sustainability metrics.

## Brand personality & voice

- Professional B2B sustainability platform with engaging elements (gamification, AI copilot).
- Marketing-oriented landing page suggests approachable but credible tone.

## Visual design & UX direction

- Light/dark theme toggle supported.
- shadcn-style UI components used throughout.
- Tailwind CSS 4 for styling.
- Recharts for data visualization/charts.
- Command palette pattern (Ctrl+K) for AI copilot access.
- Chat panel for conversational AI interactions.
- React Router for multi-page navigation.
- Responsive and accessible patterns expected given shadcn/Tailwind stack.

## Decisions, constraints & rationale

- **Framework**: vite-react (React 19 + TypeScript + Vite).
- **Backend**: Supabase — handles auth, data storage, and edge functions; 10 database migrations covering master data, transactional tables, security policies, and demo users/data already seeded.
- **Data fetching**: React Query.
- **UI stack**: Tailwind CSS 4, shadcn-style components, Recharts.
- **No `.bolt/prompt`** exists yet — no explicit user instructions or global constraints documented.

## Open questions & assumptions

- Specific AI service/provider backing the copilot is unspecified.
- Production readiness vs. demo state unclear despite seeded demo data.
- No explicit brand guidelines, color palette, or typography preferences documented yet — inferred only from component stack defaults.