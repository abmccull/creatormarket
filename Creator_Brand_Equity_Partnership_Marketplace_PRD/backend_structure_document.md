# Backend Structure Document

## 1. Backend Architecture

This backend is built using a modular, service-oriented structure that keeps each responsibility separate and easy to maintain. Here’s how it’s organized:

• Server Framework: Node.js with Express.js for handling HTTP requests and routing.  
• Service Layer: Business logic is placed in services (for example, MatchingService, UserService, AgreementService) to keep controllers thin.  
• Data Access Layer: A repository pattern wraps all database queries, making it easy to swap out implementations or mock data for tests.  
• AI/ML Modules: Separate microservices or worker processes (using TensorFlow or PyTorch) handle model training, inference, and scoring. These communicate with the main app via REST or a message queue if needed.

How it supports key goals:

• Scalability: Services can be scaled independently (e.g., AI workers can be replicated separately).  
• Maintainability: Clear separation between routing, business logic, and data access makes updates isolated and safer.  
• Performance: Lightweight controllers and caching layers (Redis) speed up common queries; asynchronous processing offloads heavy tasks (data imports, AI inference).

## 2. Database Management

We store all structured data in PostgreSQL via Supabase. Here’s how we manage data:

• Database Type: Relational (SQL) database.  
• Provider: Supabase (hosted PostgreSQL) with built-in auth, row-level security, and real-time subscription support.  
• Data Organization:
  - Core entities (Users, Creators, Brands, Partnerships, Agreements).  
  - Time-series or historical tables for weekly social metrics.  
  - Audit/versioning tables for agreement history (to meet GDPR/CCPA requirements).  
• Access Patterns:
  - Read-heavy on profile and matching endpoints, optimized with indexes and caching.  
  - Write-heavy for onboarding, negotiations, and agreement signing, handled in transactions to ensure consistency.  
• Data Practices:
  - Soft deletes and audit logs for GDPR/CCPA.  
  - Encryption at rest (handled by Supabase).  
  - Row-level security policies enforce that users can only access their own data.

## 3. Database Schema

### Human-Readable Schema

• Users: id, email, password_hash, role (creator, brand, admin), created_at  
• Creators: user_id, social_ids (YouTube, TikTok), follower_count, engagement_rate, bio  
• Brands: user_id, company_name, industry, ideal_creator_profile  
• SocialMetrics: creator_id, platform, date, followers, views, likes  
• Matches: id, creator_id, brand_id, score, status (pending, accepted, rejected)  
• Negotiations: match_id, messages (chat log), suggested_equity_split  
• Agreements: id, match_id, signed_pdf_url, version, created_at  
• AdminMetrics: record of key stats (daily user counts, partnership counts, NPS scores)

### PostgreSQL Schema (SQL)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT CHECK (role IN ('creator','brand','admin')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Creators table
CREATE TABLE creators (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  youtube_id TEXT,
  tiktok_id TEXT,
  follower_count INT,
  engagement_rate FLOAT,
  bio TEXT,
  PRIMARY KEY (user_id)
);

-- Brands table
CREATE TABLE brands (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT,
  industry TEXT,
  ideal_profile JSONB,
  PRIMARY KEY (user_id)
);

-- Social Metrics
CREATE TABLE social_metrics (
  id BIGSERIAL PRIMARY KEY,
  creator_id UUID REFERENCES creators(user_id) ON DELETE CASCADE,
  platform TEXT,
  date DATE,
  followers INT,
  views INT,
  likes INT
);

-- Matches
CREATE TABLE matches (
  id UUID PRIMARY KEY,
  creator_id UUID REFERENCES creators(user_id),
  brand_id UUID REFERENCES brands(user_id),
  score FLOAT,
  status TEXT CHECK (status IN ('pending','accepted','rejected')) DEFAULT 'pending'
);

-- Negotiations
CREATE TABLE negotiations (
  match_id UUID PRIMARY KEY REFERENCES matches(id),
  messages JSONB,
  suggested_equity_split JSONB
);

-- Agreements
CREATE TABLE agreements (
  id UUID PRIMARY KEY,
  match_id UUID REFERENCES matches(id),
  signed_pdf_url TEXT,
  version INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin Metrics
CREATE TABLE admin_metrics (
  id BIGSERIAL PRIMARY KEY,
  metric_date DATE,
  total_users INT,
  active_partnerships INT,
  match_rate FLOAT,
  churn_rate FLOAT,
  nps_score INT
);
```  

## 4. API Design and Endpoints

We use RESTful endpoints with JSON payloads. Authentication is via JWT tokens obtained at login. Key routes include:

• **Auth**  
  - POST /auth/signup — create a new user (creator or brand)  
  - POST /auth/login — return JWT token  
  - POST /auth/logout — invalidate token

• **Profile Management**  
  - GET /users/me — fetch own profile  
  - PUT /users/me — update profile details  
  - POST /users/me/connect — link social accounts (YouTube/TikTok)

• **Matching**  
  - GET /matches — list matches (with filters)  
  - POST /matches/swipe — swipe action (like/dislike) triggers new match or reject  
  - GET /matches/:id — match details

• **Negotiations & Agreements**  
  - GET /matches/:id/negotiation — fetch chat log and splits  
  - POST /matches/:id/negotiation — send message or update split suggestion  
  - POST /matches/:id/agreement — sign agreement (integrated with DocuSign/HelloSign)  
  - GET /agreements/:id — download signed PDF

• **Search & Discovery**  
  - GET /search/creators — filter by audience size, engagement, industry, equity preferences  
  - GET /search/brands — filter by industry, funding stage, target audience

• **Admin Dashboard**  
  - GET /admin/metrics — overview stats  
  - GET /admin/users — list users with filters  
  - POST /admin/alerts — create or resolve issue alerts

## 5. Hosting Solutions

• **Backend Services:** DigitalOcean Droplets and Kubernetes for containers  
  - Auto-scaling groups handle traffic spikes.  
  - Managed databases via Supabase reduce operational overhead.  
• **Frontend:** Vercel for React Native web preview or static marketing site  
• **Benefits:**  
  - High reliability with SLAs.  
  - Cost-effective pay-as-you-go pricing.  
  - Easy scaling: vertical scaling on Droplets or horizontal with Kubernetes.

## 6. Infrastructure Components

• **Load Balancer** (DigitalOcean Load Balancers)  
  - Distributes incoming API requests across multiple Droplets.  
  - Health checks remove unhealthy instances automatically.

• **Caching** (Redis)  
  - Session caching (JWT blacklists), rate limiting, and frequent queries (profile lookups, search results).

• **CDN** (Cloudflare or Supabase’s edge network)  
  - Serves static assets (images, marketing pages).  
  - Speeds up social preview images and public profile previews.

• **Message Queue** (optional, e.g., RabbitMQ or DigitalOcean’s managed queues)  
  - Handles background tasks: weekly data imports, AI scoring jobs, email notifications.

## 7. Security Measures

• **Authentication & Authorization**  
  - Email/password with bcrypt hashing.  
  - JWT tokens with short lifespan and refresh tokens.  
  - Role-based access control (creators, brands, admins).  
  - Supabase row-level security policies.

• **Data Protection**  
  - Encryption at rest (managed by Supabase).  
  - TLS for all in-transit data.  
  - Secure third-party integrations via OAuth or API keys stored in a secrets manager.

• **Compliance**  
  - GDPR/CCPA: data deletion requests, opt-out mechanisms, audit logs.  
  - SOC 2 readiness: logging, incident response plans, regular security reviews.

## 8. Monitoring and Maintenance

• **Error Tracking:** Sentry captures exceptions and performance bottlenecks in real time.  
• **Metrics & Logs:** Datadog for application metrics (CPU, memory, response times) and centralized log aggregation.  
• **Alerts:** PagerDuty or Slack notifications for high error rates, slow queries, or infrastructure issues.  
• **Maintenance Strategies:**  
  - CI/CD via GitHub Actions runs tests, lints, and deploys to staging/production.  
  - Blue/green or canary deployments minimize downtime.  
  - Automated database backups and periodic restores to ensure recoverability.

## 9. Conclusion and Overall Backend Summary

Our backend is a flexible, scalable Node.js/Express system with a Supabase PostgreSQL core. We’ve layered clear separation of concerns—routing, business logic, data access—and added AI microservices for matching. Deploying on DigitalOcean with managed components ensures reliability, while Vercel hosts any static frontends. Security, monitoring, and compliance are baked in from day one. This setup aligns perfectly with the goal of rapidly launching an "AngelList for Creator-Founders," delivering a robust platform for long-term, equity-based partnerships.