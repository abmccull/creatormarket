# Implementation plan

## Phase 1: Environment Setup

1. Prevalidation: Ensure project root does not contain `/frontend` or `/backend` directories to avoid redundant initialization (Project Overview).  
   Validation: Run `ls | grep -E "frontend|backend"` and ensure no output.
2. Install Node.js v20.2.1 globally (Tech Stack: Backend).  
   Validation: `node -v | grep "v20.2.1"`.
3. Install Yarn v1.22.19 globally via npm (Tech Stack: Frontend).  
   Validation: `yarn -v | grep "1.22.19"`.
4. Install Supabase CLI v2.15.2 globally: `npm install -g supabase@2.15.2` (Tech Stack: Database).  
   Validation: `supabase --version | grep "2.15.2"`.
5. Install React Native CLI v0.72.7 globally: `npm install -g react-native-cli@0.72.7` (Tech Stack: Frontend).  
   Validation: `react-native --version | grep "0.72.7"`.
6. Install Sentry CLI v2.14.4 globally: `npm install -g @sentry/cli@2.14.4` (Non-Functional Requirements: Monitoring).  
   Validation: `sentry-cli --version | grep "2.14.4"`.
7. Create root `.env` file with keys `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DOCUSIGN_CLIENT_ID`, `DOCUSIGN_CLIENT_SECRET`, `STRIPE_SECRET_KEY` (Core Features: Negotiation/Signing).
8. Create project directories `/frontend` and `/backend` in the project root (Project Overview).
9. Validation: Confirm directories created with `ls | grep -E "frontend|backend"` (Project Overview).

## Phase 2: Frontend Development

10. Initialize React Native TypeScript project in `/frontend`:  
    ```bash
    cd frontend
    npx react-native init CreatorBrandApp --template react-native-template-typescript --name CreatorBrandApp
    ```  
    (Tech Stack: Frontend)
11. Install Supabase JS SDK v2.14.1 in `/frontend`:  
    ```bash
    cd frontend
    yarn add @supabase/supabase-js@2.14.1
    ```  
    (Tech Stack: Database)
12. Install React Navigation v6 and dependencies in `/frontend`:  
    ```bash
    cd frontend
    yarn add @react-navigation/native@6.1.1 @react-navigation/native-stack@6.9.12 react-native-screens@3.22.0 react-native-safe-area-context@4.5.0
    ```  
    (Tech Stack: Frontend)
13. Create `LoginScreen.tsx` at `/frontend/src/screens/LoginScreen.tsx` with email/password fields and a “Sign In” button (Core Features: Onboarding/Profiles).
14. Create `CreatorProfileScreen.tsx` at `/frontend/src/screens/CreatorProfileScreen.tsx` with YouTube/TikTok API key input and equity preference dropdown (Core Features: Onboarding/Profiles).
15. Create `BrandProfileScreen.tsx` at `/frontend/src/screens/BrandProfileScreen.tsx` with ICP fields, stage selector, and offer range slider (Core Features: Onboarding/Profiles).
16. Create `api.ts` at `/frontend/src/services/api.ts` exporting an initialized Supabase client using `process.env` variables (Tech Stack: Database).
17. Configure navigation stack in `/frontend/src/navigation/AppNavigator.tsx` registering `LoginScreen`, `CreatorProfileScreen`, and `BrandProfileScreen` (App Flow: Onboarding Sequence).
18. Validation: Run:
    ```bash
    cd frontend
    yarn start
    ```  
    and launch iOS/Android simulators to verify the Login screen appears (Tech Stack: Frontend).

## Phase 3: Backend Development

19. Initialize Node.js project in `/backend`:  
    ```bash
    cd backend
    npm init -y
    ```  
    (Tech Stack: Backend)
20. Install dependencies in `/backend`:  
    ```bash
    npm install express@4.18.2 cors@2.8.5 dotenv@16.0.3 @supabase/supabase-js@2.14.1 bcrypt@5.1.0 body-parser@1.20.1
    ```  
    (Tech Stack: Backend)
21. Create `/backend/src/index.js` with Express server on port 3001, load `dotenv`, and apply CORS for `http://localhost:8081` and `exp://*` (Tech Stack: Backend).
22. Create `/backend/src/supabaseClient.js` exporting a Supabase client instantiated with the service role key from `.env` (Core Features: Onboarding/Profiles).
23. Create database schema file `/backend/db/schema.sql` defining tables: `users`, `profiles`, `partnerships`, and `matches` per platform requirements (Tech Stack: Database).
24. Validation: Run:
    ```bash
    psql -h <SUPABASE_HOST> -U <SERVICE_ROLE> -d postgres -f backend/db/schema.sql
    ```  
    replacing `<SUPABASE_HOST>` and `<SERVICE_ROLE>` after retrieving from Supabase dashboard (Tech Stack: Database).
25. Create `/backend/src/routes/auth.js` with endpoints `POST /signup` and `POST /login`, implementing JWT issuance after verifying credentials against Supabase auth (Core Features: Onboarding/Profiles).
26. Create `/backend/src/routes/profile.js` with endpoints `POST /profile/creator` and `POST /profile/brand` inserting into the `profiles` table (Core Features: Onboarding/Profiles).
27. Create `/backend/src/routes/match.js` with `GET /match/:userId` returning a placeholder ML prediction score (Core Features: AI Matching).
28. Validation: Use Postman to test `POST /signup`, `POST /login`, `POST /profile/creator`, and `GET /match/:userId` all return expected 200 responses (Core Features: Onboarding/Profiles).

## Phase 4: Integration

29. In `/frontend/src/services/api.ts`, add functions `signup`, `login`, `createCreatorProfile`, `createBrandProfile`, and `getMatch` calling the backend endpoints using `fetch` (Integration).
30. In `/backend/src/index.js`, update CORS middleware to allow requests from deployed frontend domain and local dev (`http://localhost:8081`, `exp://*`) (Integration).
31. In `/frontend/src/screens/LoginScreen.tsx`, integrate the `signup` and `login` functions, handling navigation to `CreatorProfileScreen` or `BrandProfileScreen` on success (App Flow: Onboarding Sequence).
32. Validation: Perform a manual end-to-end test—sign up as a creator, log in, fill out the creator profile, then verify the new profile appears in Supabase dashboard (Integration).

## Phase 5: Deployment

33. Create `vercel.json` in `/frontend` with the following content:  
    ```json
    {
      "buildCommand": "yarn build",
      "outputDirectory": "."
    }
    ```  
    (Tech Stack: Cloud Hosting)
34. In Vercel dashboard, import the `/frontend` repo and set environment variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` (Cloud Hosting).
35. Create `/backend/Dockerfile`:  
    ```dockerfile
    FROM node:20.2.1
    WORKDIR /app
    COPY package*.json ./
    RUN npm install
    COPY . .
    CMD ["node","src/index.js"]
    ```  
    (Tech Stack: Backend)
36. Push `/backend` to GitHub and deploy via DigitalOcean App Platform in region `ams3`, configuring env vars `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DOCUSIGN_CLIENT_ID`, `DOCUSIGN_CLIENT_SECRET`, `STRIPE_SECRET_KEY` (Tech Stack: Cloud Hosting).
37. In Supabase dashboard, enable Row Level Security for all tables and configure API CORS to allow requests from `https://<frontend_domain>` (Non-Functional Requirements: Security).
38. Install and configure Sentry SDK in `/frontend/src/index.js` and `/backend/src/index.js`, initializing with the DSN from your Sentry project (Non-Functional Requirements: Monitoring).
39. Validation: Trigger test errors in both frontend and backend to confirm they appear in the Sentry dashboard (Non-Functional Requirements: Monitoring).
40. Run end-to-end tests with Cypress against the production URL verifying signup, login, and profile flows (Non-Functional Requirements: Performance).