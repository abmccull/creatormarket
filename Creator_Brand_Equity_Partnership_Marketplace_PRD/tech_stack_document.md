# Tech Stack Document

This document explains the technology choices for our Creator-Brand Equity Partnership Platform in simple, everyday language. It covers why each tool or service was picked and how it helps the platform work reliably, securely, and at scale.

## Frontend Technologies

Our user interface lives in a single codebase that works on web, iOS, and Android devices. Here’s what we chose and why:

- **React Native**  
  A popular framework that lets us write one set of code for both mobile apps and the web (via React Native Web). This speeds up development and keeps the look and feel consistent across devices.

- **Custom Design System**  
  Since we don’t have existing brand guidelines, we’re building our own set of reusable colors, fonts, and components. This ensures a unique, cohesive visual identity and makes future updates easier.

- **Styled Components (CSS-in-JS)**  
  For styling our React Native components in a modular, easy-to-maintain way. Styles live alongside the code that uses them, cutting down on guesswork.

- **React Navigation**  
  A well-supported library for moving between screens, handling complex flows like onboarding, swiping through matches, and viewing dashboards.

- **Accessibility Tools**  
  We follow WCAG guidelines and use built-in React Native accessibility props to ensure everyone can use the app, including voiceover support and high-contrast modes.

## Backend Technologies

Our server side handles data storage, AI matchmaking, document workflows, and more:

- **Node.js**  
  A fast, JavaScript-based server environment. It lets us share code and libraries between front end and back end, speeding development.

- **Express.js**  
  A lightweight web framework on top of Node.js for building our API endpoints—everything from user signup to match recommendations.

- **Supabase (PostgreSQL Database + Auth)**  
  Provides a managed Postgres database, plus built-in email/password authentication. We store user profiles, match history, chat logs, and signed agreements here.

- **TensorFlow & PyTorch**  
  Two leading machine learning libraries. We use them (and hosted ML servers) for deep audience analysis, predictive modeling, and ongoing tuning of our matchmaking engine.

- **In-App Chat & AI Assistants**  
  Powered by our Node.js API plus lightweight AI microservices. They suggest fair equity splits and answer simple user questions right in the chat.

## Infrastructure and Deployment

These choices keep our platform reliable, easy to update, and ready to grow:

- **Vercel**  
  Hosts our front end (React Native Web). Provides automatic builds whenever we push updates, instant global CDN delivery, and built-in preview URLs for each code change.

- **DigitalOcean Droplets**  
  Run our Node.js/Express API and ML microservices in the cloud. We pick DigitalOcean for its simplicity, predictable pricing, and ability to scale as traffic grows.

- **Supabase Hosting**  
  Takes care of our database servers, backups, and authentication flows so we don’t have to manage low-level database operations.

- **Git & GitHub**  
  Version control and code collaboration live here. Every change is reviewed in pull requests, giving us a clear history and easy rollback if needed.

- **CI/CD Pipeline (GitHub Actions)**  
  Automatically runs tests, builds our front end, and deploys to Vercel and DigitalOcean whenever code is merged into the main branch.

- **Developer Tools**  
  - **Claude Code**: An AI assistant that lives in our terminal, helping developers understand and navigate the codebase faster.  
  - **Local Docker Setup**: Mirrors production services (database, ML models) to reduce "it works on my machine" issues.

## Third-Party Integrations

We connect to several external services to power key features without rebuilding from scratch:

- **YouTube API & TikTok API**  
  Weekly imports of creator analytics (follower counts, video performance) to feed into our AI matching.

- **DocuSign & HelloSign**  
  Embedded e-signature solutions for signing SAFE-based equity agreements.

- **Carta**  
  Holds equity in escrow and tracks ownership, ensuring safe, compliant transfers when deals close.

- **Stripe**  
  Processes platform fees and subscription payments for Pro and Enterprise tiers.

- **Sentry**  
  Captures and tracks runtime errors in real time so our team can fix bugs before they affect too many users.

- **Datadog**  
  Monitors server performance (CPU, memory, response times) and alerts us to anomalies or spikes in traffic.

## Security and Performance Considerations

Protecting user data and keeping the app snappy are top priorities:

- **Authentication & Access Control**  
  - Email/password login via Supabase Auth  
  - Role-based access so only platform admins see internal dashboards  
  - Optional two-factor methods planned for future releases

- **Data Protection**  
  - TLS/SSL encryption for all data in transit  
  - Database encryption at rest via Supabase  
  - Indefinite storage of signed agreements with full version history, deletable only per GDPR/CCPA requests

- **Compliance**  
  - Built-in GDPR and CCPA controls (data export, right to be forgotten)  
  - SOC 2 readiness for audit-level trust and security

- **Performance Optimizations**  
  - CDN-served front end via Vercel for sub-2-second load times  
  - Caching of AI model predictions and frequently accessed data  
  - Horizontal scaling of DigitalOcean droplets under load

## Conclusion and Overall Tech Stack Summary

Our goal was to balance speed of development, user experience, security, and scalability. Here’s a quick recap:

- **Frontend:** React Native + custom design system for a smooth, consistent experience on web and mobile.  
- **Backend:** Node.js + Express with Supabase for data/auth and TensorFlow/PyTorch for AI matchmaking.  
- **Infrastructure:** Vercel (front end), DigitalOcean (API/ML), GitHub Actions for CI/CD.  
- **Integrations:** YouTube/TikTok APIs, DocuSign/HelloSign, Carta, Stripe, Sentry, Datadog.  
- **Security & Performance:** GDPR/CCPA compliance, encrypted data, monitored services, and global CDN delivery.

Together, these technologies ensure our platform can deliver fun, AI-driven matchmaking, smooth equity workflows, and reliable partnership tracking—helping creators and brands build real ownership, not just one-off promotions.