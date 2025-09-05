# Frontend Guideline Document

This document lays out how we build, style, and maintain the mobile-first frontend for our equity-based creator-brand marketplace. It’s written in clear terms so anyone—technical or not—can understand how the pieces fit together.

## 1. Frontend Architecture

### Frameworks and Libraries
- **React Native:** Our core platform for building both iOS and Android apps from one codebase. It ensures consistent look and feel and speeds up development.
- **React Navigation:** Manages in-app navigation (stacks, tabs, drawers) in a familiar, declarative way.
- **Redux Toolkit + Redux Persist:** Centralizes app state (user data, session, matching results) and persists key state (auth tokens, swipe progress) between launches.
- **Styled-Components (native):** Allows writing component-scoped styles in JavaScript, making theming and style reuse simple.
- **Lottie-React-Native:** Drives our fun, gamified animations (swipe feedback, loading streaks, leaderboards).
- **Supabase JS Client:** Handles real-time data sync (profiles, chats) and authentication flows.
- **Sentry (React Native SDK):** Catches errors in production with stack traces and user context.
- **Datadog RUM:** Monitors app performance and user flows in real time.

### Supporting Scalability, Maintainability, Performance
- **Modular Codebase:** We split features into clear folders (e.g., Onboarding, Matching, Chat). This keeps the code easy to navigate.
- **Component Library:** Building reusable atoms/molecules/organisms speeds up feature work and maintains UI consistency.
- **Lazy Loading & Code Splitting:** Screens are loaded only when needed, reducing initial app size and load time.
- **Theming & Style Tokens:** Centralized colors, typography, and spacing make global updates painless.

## 2. Design Principles

### Key Principles
1. **Usability:** Simple, intuitive flows—think Tinder-style swipe UI for AI matching plus clear, guided forms in onboarding.
2. **Accessibility:** Conforms to WCAG guidelines. All text has sufficient contrast, touch targets are ≥44×44pt, and voice onboarding is available.
3. **Responsiveness:** While mobile-first, layouts adapt to tablets and different device sizes using flexbox and percentage-based dimensions.
4. **Engagement:** Gamification elements (streaks, leaderboards) keep users invested. Animations are snappy but not distracting.

### Applying Them
- **Onboarding:** Clear progress bars, voice prompts for accessibility, large buttons.
- **Profile Cards:** Glassmorphic panels with subtle frosted backgrounds, high-contrast text.
- **Error States:** Friendly, descriptive messages (e.g., “Oops! Your network is shaky. Trying again…”).

## 3. Styling and Theming

### Styling Approach
- **Styled-Components (native):** Styles are co-located with components. We use props to switch themes or variants (e.g., `<Button variant="primary" />`).
- **Design Tokens:** Defined in a `/theme` folder with colors, fonts, and spacing.

### Theming
- **Single Light Theme (MVP):** Future Dark Mode support is scaffolded via a `ThemeProvider`. Switching themes only requires toggling the token set.

### Visual Style
- **Overall Style:** Modern with glassmorphism for profile cards, flat UI for navigation and forms.
- **Glassmorphism:** Semi-transparent surfaces, subtle blur, light borders.
- **Typography:** “Montserrat” for headings, “Open Sans” for body. Both are Google Fonts—light on the eye and modern.

### Color Palette
- **Primary:** #5A67D8 (deep indigo)
- **Secondary:** #ECC94B (warm gold)
- **Accent:** #48BB78 (fresh green)
- **Background:** #FFFFFF (white)
- **Surface (card):** rgba(255, 255, 255, 0.75)
- **Border/Divider:** #E2E8F0 (light gray)
- **Error:** #E53E3E (red)
- **Success:** #38A169 (green)

## 4. Component Structure

### Folder Organization
- `/components/atoms` – Buttons, Inputs, Icons, Typography
- `/components/molecules` – Form fields, Card headers, Profile badges
- `/components/organisms` – Onboarding steps, Chat window, Matching swipe deck
- `/screens` – Entry points per feature (Onboarding, Home, Search, Chat, Admin Dashboard)

### Reusability and Consistency
- Every UI element is built once as an atom or molecule, then composed into bigger pieces. This reduces duplicate code and enforces a consistent look.

## 5. State Management

### Approach and Libraries
- **Redux Toolkit:** Simplifies store setup, actions, and reducers. We group slices by feature (authSlice, matchSlice, chatSlice).
- **Redux Persist:** Keeps auth tokens and user preferences between sessions.
- **Context API:** Used sparingly for theming and localization context.

### Data Flow
1. **User Action:** Dispatches a Redux action (e.g., `loginUser(credentials)`).
2. **Async Thunk:** Calls Supabase for auth, updates state on success/failure.
3. **Selectors:** Components subscribe to slices of state via `useSelector`, ensuring they only re-render on relevant updates.

## 6. Routing and Navigation

### Library
- **React Navigation (v6):** Our go-to for stack and tab navigators.

### Structure
- **Auth Stack:** Login, Onboarding, Social Connect screens.
- **Main Tab Navigator:** Home (matching), Discover (search + filters), Chat, Profile.
- **Admin Stack:** Accessible only to admin users—User Management, Equity Agreements, Reports.

### Navigation Patterns
- Swipeable cards on Home, bottom tabs for core sections, header back buttons for nested flows.

## 7. Performance Optimization

### Strategies
- **Lazy Loading Screens:** `React.lazy` and dynamic imports for heavy screens (Admin Dashboard).
- **Hermes Engine:** Enabled on Android for faster start-up and memory efficiency.
- **Optimized Images:** Use WebP or compressed JPG/PNG. Leverage `react-native-fast-image`.
- **List Virtualization:** FlatList with `windowSize` tuned for large lists (feeds, search results).
- **Memoization:** `React.memo` and `useCallback` to prevent unnecessary re-renders.

### Monitoring
- **Datadog RUM:** Tracks screen load times, API call latency.
- **Sentry Performance:** Monitors method and render durations.

## 8. Testing and Quality Assurance

### Test Types
- **Unit Tests:** Business logic and pure functions (matching score calculations) with **Jest**.
- **Component Tests:** UI snapshots and interactions using **React Native Testing Library**.
- **End-to-End (E2E) Tests:** Critical user journeys (login → swipe → chat) using **Detox**.

### CI/CD Integration
- **GitHub Actions:** Runs tests on every PR. Failing tests block merges.
- **Pre-commit Hooks:** `eslint` and `prettier` checks to enforce code style.

## 9. Conclusion and Overall Frontend Summary

Our frontend is a modern React Native app built for speed, scalability, and an engaging user experience. We rely on a clear component hierarchy, robust state management with Redux Toolkit, and strong monitoring/testing practices to deliver a reliable product. The design system—built from scratch—ensures consistency and flexibility as we grow from MVP to a full-fledged platform. Accessibility, performance, and maintainability are first-class citizens in every decision, matching our goal of connecting creators and brands at scale.

---

With these guidelines, any team member can understand how to contribute to or extend the frontend codebase without confusion.