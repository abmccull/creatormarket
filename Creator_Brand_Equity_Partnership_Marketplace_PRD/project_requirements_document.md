# Project Requirements Document (PRD)

## 1. Project Overview

This platform is a two-sided marketplace connecting startups and DTC brands with creators (influencers, YouTubers, TikTokers, podcasters, etc.) for long-term, equity-based partnerships instead of one-off payments. Creators gain ownership and ongoing upside by promoting products they truly believe in, while brands tap into engaged audiences without blowing their marketing budgets. At its heart is an AI-powered matchmaking engine that analyzes creator audiences and brand profiles, predicts partnership success, and surfaces the best fits via a fun, swipe-style interface.

We’re building this to solve two big problems. First, startups often lack cost-effective distribution channels and burn cash on ads. Second, creators get paid per post but miss out on wealth creation when products take off. By aligning incentives through equity deals, both sides win together. Success for the MVP means attracting 5,000 creators and 5,000 brands, facilitating hundreds of equity partnerships, achieving a match-acceptance rate above 30%, and maintaining a three-month retention over 60%.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (MVP):**

*   User onboarding and profile creation for creators and brands (email/password sign-up)
*   Weekly-scheduled import of YouTube, TikTok, and podcast metrics
*   AI-driven matchmaking engine with semantic scoring and ROI prediction
*   Swipe-style discovery feed and advanced search filters
*   In-app chat with AI equity recommendations
*   SAFE-based equity templates, DocuSign/HelloSign integration, and Carta escrow
*   Version history and indefinite document storage (GDPR/CCPA compliant)
*   Internal admin dashboard (user counts, match rates, cycle times, revenue, alerts)

**Out-of-Scope (Phase 2+):**

*   Post-partnership collaboration tools (promo analytics, vesting milestone tracking)
*   Community features (forums, pitch nights, educational content)
*   Portfolio valuation tracker for creators
*   Affiliate/referral partnerships and sponsorship ad placements
*   Advanced AI ROI simulations and anonymized benchmark reports

## 3. User Flow

A **creator** arrives at the site, signs up with email/password, and connects their social channels. The system imports audience data weekly, then AI generates a summary of their reach, demographics, and content themes. They land on a swipe-style discovery feed showing brands matched by “Audience Fit” scores. When a creator swipes right or applies, an in-app chat opens, where AI suggests fair equity percentages. Once both sides agree, they finalize using a SAFE template, sign via DocuSign/HelloSign, and escrow equity through Carta. The creator then returns to their private dashboard to track upcoming deliverables, equity vesting, and high-level partnership status.

A **brand founder** signs up, fills out an ideal customer profile (ICP), funding stage, and equity offer range. The platform analyzes these inputs, crafts a concise brand summary, and pushes it into the marketplace. Brands browse creator cards, filter by audience size or vertical, and swipe to indicate interest. Chat threads form instantly when there’s a mutual match; AI helps draft terms and vesting schedules. After signing, the brand sees all active partnerships in their dashboard, with alerts for pending milestones, upcoming signature requests, and weekly performance snapshots.

## 4. Core Features

*   **Authentication & Roles**

    *   Email/password sign-up for creators and brands
    *   Internal admin role with dashboard access

*   **Onboarding & Profiles**

    *   Weekly sync of YouTube, TikTok, podcast metrics via official APIs
    *   AI-generated audience and brand summaries
    *   Equity preference settings

*   **AI-Powered Matching Engine**

    *   Semantic analysis of content and ICP
    *   Predictive ROI scoring
    *   Gamified badges, streaks, and swipe interactions

*   **Search & Discovery**

    *   Filters: audience size, engagement rate, vertical, equity range
    *   Dynamic feed combining AI suggestions and saved criteria alerts

*   **Negotiation & Legal Workflow**

    *   In-app chat with AI equity split recommendations
    *   SAFE-based templates, version history, indefinite storage
    *   DocuSign and HelloSign integrations
    *   Carta escrow for equity allocations

*   **Admin Dashboard**

    *   Metrics: total users, active partnerships, new sign-ups/week, match acceptance rate, average negotiation cycle, revenue, churn, NPS
    *   Alerts: drops in activity, failed document sign-offs, support spikes

## 5. Tech Stack & Tools

*   **Frontend:** React Native (mobile-first)

*   **Backend:** Node.js, Supabase (Postgres-based)

*   **AI/ML:** TensorFlow or PyTorch for matching and predictive models; Claude Code for in-terminal AI assistance

*   **Hosting & Deployment:**

    *   Frontend on Vercel
    *   Backend services on DigitalOcean
    *   Database on Supabase

*   **Integrations:** YouTube API, TikTok API, DocuSign, HelloSign, Carta, Stripe (for any cash transactions)

*   **Monitoring & Error Tracking:** Sentry (recommended), with potential Datadog for performance metrics

*   **Compliance:** Built-in GDPR and CCPA support; SOC 2 readiness considerations

## 6. Non-Functional Requirements

*   **Performance:**

    *   Page or screen load times under 2 seconds
    *   Support up to 100K active users without degradation

*   **Security & Compliance:**

    *   End-to-end encryption for sensitive data
    *   Role-based access control; secure document storage
    *   GDPR & CCPA compliance from day one; SOC 2 readiness

*   **Usability & Accessibility:**

    *   WCAG 2.1 AA accessibility standard
    *   Mobile-first design with micro-interactions (confetti, progress bars)

*   **Reliability:**

    *   99.9% uptime SLA
    *   Automated backups and disaster recovery for user data and documents

## 7. Constraints & Assumptions

*   Only email/password sign-up initially; no social/SAML SSO or 2FA in MVP
*   Data imports scheduled weekly, not real-time, due to API rate limits
*   Legal templates and version history stored indefinitely unless a user requests GDPR-style deletion
*   Private profiles by default; limited anonymized public previews for SEO only
*   Brand style guidelines do not exist yet; a new design system will be created from scratch
*   Dependent on third-party services: YouTube/TikTok APIs, DocuSign, HelloSign, Carta
*   Internal admin users handle compliance checks before profiles go live

## 8. Known Issues & Potential Pitfalls

*   **API Rate Limits:** Weekly sync reduces risk, but heavy usage may hit quotas—monitor and apply back-off logic.
*   **Marketplace Chicken-Egg:** Early adoption must be seeded via incentives (free premium, referrals) and vertical focus to balance creators/brands.
*   **AI Bias & Fairness:** Use anonymized data for model training; implement bias-aware safeguards.
*   **Legal & Regulatory Change:** Equity regulations may vary by region—keep templates under version control and consult legal as rules evolve.
*   **Third-Party Downtime:** Plan fallback flows if DocuSign/HelloSign or Carta are unavailable—e.g., temporary PDF export.
*   **Data Privacy:** Ensure clear consent flows for data imports and public previews; update as regional privacy laws expand.

This PRD captures the full scope of the MVP launch, setting clear boundaries, user journeys, feature details, and technical foundations. It’s designed to serve as the definitive guide for all future technical documents and implementation plans.
