# Edtech

A premium, frontend-first React Native learning app — recorded courses, live classes, a community feed, notifications, and progress tracking. The entire app runs against a mocked backend (simulated network delay, errors, and offline states) so it's fully usable today; swapping in a real API later only touches the `src/api/` layer.

Building the real backend? Start with **[BACKEND.md](./BACKEND.md)** — the full data model, endpoint contract, and business logic the client already assumes.

## Tech stack

- **React Native 0.86** (New Architecture, Hermes), **React 19**, **TypeScript**
- **React Navigation** (native-stack + bottom-tabs) with a custom floating tab bar
- **TanStack Query** for server state (caching, mutations, optimistic likes, infinite scroll)
- **Zustand** for client state (auth session, theme, network simulation, UI toasts)
- **React Native Reanimated + Gesture Handler** for micro-interactions (press scale, like burst, animated tab indicator, progress rings)
- **@gorhom/bottom-sheet** for comments/quick-action sheets
- **lucide-react-native** for a consistent icon set
- A hand-built design-token system (`src/theme/`) — light/dark color roles, type scale, spacing, radius, elevation, motion — instead of a component library

## Getting started

> Make sure you've completed the React Native [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide first.

```sh
npm install
```

### iOS (first run / after native dep changes)

```sh
bundle install
bundle exec pod install
```

### Run the app

```sh
# Terminal 1 — Metro
npm start

# Terminal 2
npm run android
# or
npm run ios
```

### Demo login

Auth is fully mocked — any password works for a seeded account:

- `ananya.sharma@demo.app` (or any of the other seeded users in `src/mocks/users.ts`)
- OTP screens accept the fixed demo code **123456**

## Mock backend

There is no server. `src/api/*.ts` exposes async functions shaped like a real REST client (`CourseAPI.getCourses()`, `CommunityAPI.likePost()`, ...); each call is routed through `src/api/client.ts`, which:

- adds a randomized **300–1200ms** network delay
- occasionally throws a transient error (`ApiError`) so loading/error UI actually gets exercised
- respects a simulated **offline** flag (`useNetworkStore`) that fails every call until it's cleared
- is wrapped in `withRetry` for reads worth auto-retrying

All mutable state (enrollments, likes, comments, notification read-state, follows, profile edits) lives in an in-memory store (`src/api/db.ts`) seeded once from the pure fixtures in `src/mocks/` (8 courses, ~120 lessons, 10 live sessions, 50 community posts, 250 comments, 40 notifications, 6 users). Screens never import `src/mocks/` directly — they go through `src/hooks/` (TanStack Query) → `src/api/`.

## Project structure

```
src/
├── api/            Mocked API layer (auth, courses, lessons, live, community, notifications, profile, settings)
├── components/
│   ├── primitives/ Button, Chip, Badge, Avatar, TextField, SearchBar, Tabs, FAB, Skeleton...
│   ├── cards/       CourseCard, LessonCard, LiveClassCard, CommunityPostCard...
│   ├── feedback/    EmptyState, ErrorState, OfflineBanner, SnackbarHost, Dialog, BottomSheet
│   ├── layout/      Screen, SectionHeader, StickyCTA
│   └── icon/        Centralized Icon component over lucide-react-native
├── hooks/          TanStack Query hooks per domain (useCourses, useCommunity, useAuth...)
├── lib/            QueryClient + query key factory
├── mocks/          Seed fixtures (users, courses, lessons, posts, comments, notifications...)
├── navigation/     Auth stack, bottom tabs, per-tab stacks, custom tab bar
├── screens/        onboarding, auth, home, learning, community, notifications, profile
├── store/          Zustand stores (auth session, theme, network, recently-viewed, UI toasts)
├── theme/          Design tokens: colors, typography, spacing, radius, elevation, motion
└── types/          Shared domain models (Course, Lesson, Post, Notification...)
```

## What's implemented

- **Onboarding + auth**: 3-slide onboarding, Welcome, Login, Register, Forgot Password, OTP verification, Reset Password
- **Home**: greeting, search, continue learning, live/upcoming classes, featured & recommended courses, recently viewed, streak card, quick actions, announcements
- **Learning**: enrolled courses, catalog browsing with search/category filters, course details (curriculum, reviews, sticky enroll/continue CTA), video player (simulated playback, speed/quality/captions, notes, bookmarks, next/previous lesson)
- **Community**: for-you/following feed, like/comment/bookmark/follow, double-tap-to-like, comments bottom sheet, full-screen create-post flow with mock image attachments
- **Notifications**: category filters, unread/read state, archive, mark-all-read
- **Profile & settings**: stats, completed/bookmarked courses, theme (light/dark/system), language, notification & privacy toggles, logout

See [SCREENS.md](./SCREENS.md) for a full screen-by-screen breakdown (layout, components, states, navigation).

## Known gaps / next steps

- Video playback is simulated (timer-driven progress over a static thumbnail) — no `react-native-video` wired up yet
- "Add photo" in Create Post attaches a placeholder image; there's no native gallery/camera picker linked
- No standalone Certificates or Saved-courses screen, and no achievements/badges section on Profile (bookmarks are still accessible via Profile's "Bookmarks" tab)
- No automated test coverage yet beyond the default Jest scaffold

## Useful commands

```sh
npx tsc --noEmit   # type-check
npm run lint       # ESLint
npm test           # Jest
```
