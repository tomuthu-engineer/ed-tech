# Screen-by-Screen Guide

Complete reference for every screen in the app: what it's for, what it's built from, how you get there, and what happens when data is loading, empty, or fails. For the tech stack, mock backend mechanics, and project layout, see [README.md](./README.md).

## Navigation map

```
RootNavigator                              (splash while session restores)
├─ AuthNavigator                           (shown when signed out)
│  Onboarding → Welcome → Login / Register → ForgotPassword → OtpVerification → ResetPassword
│
└─ AppNavigator                            (shown when signed in — 3 bottom tabs, custom TabBar)
   ├─ HomeTab → HomeStack
   │    HomeMain, Search, Category, LiveClasses,
   │    Notifications, ProfileMain, EditProfile, Settings, CourseDetails, VideoPlayer
   ├─ LearningTab → LearningStack
   │    LearningMain, CourseDetails, VideoPlayer
   └─ CommunityTab → CommunityStack
        CommunityMain, CreatePost
```

`CourseDetails` and `VideoPlayer` are registered in more than one stack (Home, Learning) so they can be pushed from wherever a course card is tapped, while staying in that tab's own back-stack. Profile, Notifications, and Settings currently live inside `HomeStack` rather than being their own tabs — the bottom nav only has **Home / Learning / Community**.

The custom **`TabBar`** (`src/navigation/TabBar.tsx`) renders an animated pill indicator behind the active tab and auto-hides itself whenever the active tab's stack is pushed past its root screen (e.g. once you're on Course Details, the tab bar disappears until you go back).

---

## Auth & Onboarding

### Onboarding
**File:** `screens/onboarding/OnboardingScreen.tsx` · **Route:** `Onboarding` (Auth stack)

- Three-slide horizontal pager (`FlatList` with `pagingEnabled`), each slide an icon-in-a-circle illustration + title + one line of copy ("Learn without limits", "Learn together, live", "Track every win").
- Animated dot pagination (width grows for the active dot), **Skip** in the top-right, and a bottom **Next / Get started** button that pages forward or replaces the route with `Welcome` on the last slide.
- No data fetching — pure static content, first screen shown to a signed-out user.

### Welcome
**File:** `screens/auth/WelcomeScreen.tsx` · **Route:** `Welcome`

- Centered brand mark (logo tile + app name + tagline), then a stacked **Log in** (filled) / **Create an account** (tonal) button pair, a divider, and **Google / Apple** outlined buttons (visual placeholders only — no OAuth wired up).
- Entry point after onboarding, and the destination `logout` returns to.

### Login
**File:** `screens/auth/LoginScreen.tsx` · **Route:** `Login`

- Email + password `TextField`s (password field has a show/hide toggle), a "Forgot password?" link, and a **Log in** button wired to `useAuth().login`.
- Pre-fills the email field with a seeded demo account and shows a caption: *"Demo tip: any password works for a seeded account."* — the mock `AuthAPI` only checks that the email exists in `src/mocks/users.ts`.
- **Error state:** inline error text under the password field, sourced from the mutation's `ApiError`.
- **Loading state:** button shows a spinner via its `loading` prop while the mutation is in flight.

### Register
**File:** `screens/auth/RegisterScreen.tsx` · **Route:** `Register`

- Name, email, password fields; **Create account** button disabled until name > 1 char, email contains `@`, and password ≥ 6 chars.
- On success, `AuthAPI.register` pushes a new user into the in-memory mock DB and logs the session in immediately (no email verification step).

### Forgot Password
**File:** `screens/auth/ForgotPasswordScreen.tsx` · **Route:** `ForgotPassword`

- Single email field + **Send code** button. Calls `AuthAPI.requestOtp`, then navigates to `OtpVerification` with `{ email, purpose: 'reset' }`.
- Errors (e.g. unknown email) surface as inline field error text.

### OTP Verification
**File:** `screens/auth/OtpVerificationScreen.tsx` · **Route:** `OtpVerification` — params: `{ email, purpose: 'reset' | 'verify' }`

- Six-box code display driven by a single hidden `TextInput` (tap anywhere in the row to focus it) — a common cross-platform pattern for segmented OTP entry without extra native deps.
- Shows the fixed **demo code (123456)** directly on screen. Auto-submits once 6 digits are entered.
- On success: `purpose: 'reset'` → replaces with `ResetPassword`; otherwise → replaces with `Login`.
- **Resend code** link re-triggers `requestOtp`.

### Reset Password
**File:** `screens/auth/ResetPasswordScreen.tsx` · **Route:** `ResetPassword` — params: `{ email }`

- New password + confirm password fields (inline "Passwords don't match" validation), **Reset password** button disabled until both are ≥ 6 chars and match.
- On success: shows a success snackbar and resets the auth stack back to `Login`.

---

## Home tab

### Home *(HomeMain)*
**File:** `screens/home/HomeScreen.tsx` · **Route:** `HomeMain`

The main hub — a single scrollable page (pull-to-refresh invalidates all queries):

1. **Header** — avatar + time-of-day greeting + name (tap avatar → `ProfileMain`), notification bell (→ `Notifications`).
2. **Search bar** — non-editable trigger that pushes the dedicated `Search` screen.
3. **Featured banner carousel** — auto-advancing (4s) horizontal `FlatList` of featured courses with a dark gradient scrim, "Featured" badge, title/instructor/duration, and animated dot indicator.
4. **Browse by Category** — horizontal row of icon tiles (one per distinct course category, color-coded via a static `CATEGORY_MAP`) → `Category` screen filtered to that category.
5. **Upcoming Courses** (live sessions) — horizontal `UpcomingClassCard` rail, "See All" → `LiveClasses`.
6. **All Courses** — full 2-column course grid (every course in the catalog).

**States:** each section skeleton-loads independently (banner, live rail, grid); the live-sessions rail has its own `ErrorState`/`EmptyState`; the course grid falls back to an empty-catalog message if nothing matches.

### Search
**File:** `screens/home/SearchScreen.tsx` · **Route:** `Search`

- Back button + live `SearchBar`, a horizontal category `Chip` row (tap to toggle a filter), and results as a simple tappable list (title + "Instructor · Category").
- Query and category filter both feed `useCourses({ query, category })`. Nothing is fetched until the user has typed something or picked a category (`EmptyState`: "Search the catalog").
- Tapping a result pushes `CourseDetails`.

### Category
**File:** `screens/home/CategoryScreen.tsx` · **Route:** `Category` — params: `{ category: string }`

- Back button, then a colored hero card (icon + category name + course count) using the same `CATEGORY_MAP` styling as Home/Explore.
- 2-column grid of every course in that category, with skeleton/error/empty states.

### Live Classes
**File:** `screens/home/LiveClassesScreen.tsx` · **Route:** `LiveClasses`

- Back button + title, then an **All Sessions / Live Now / Upcoming** `Tabs` filter over `useUpcomingLiveSessions()` (ended sessions are excluded at the hook level).
- Vertical list of `UpcomingClassCard`s. Empty/error/loading states included; tapping a card currently has no destination screen (live-session detail isn't built yet).

### Notifications
**File:** `screens/notifications/NotificationsScreen.tsx` · **Route:** `Notifications`

- Header with back button, title, and a conditional **Mark all read** link (only shown when there's an unread notification).
- Horizontal category filter chips (All / Course / Live / Community / System) plus an **Unread only** toggle chip.
- Vertical list of notification rows — unread rows use a tinted `primaryContainer` background; each row has a category icon, title, body (2-line clamp), relative timestamp, and a small archive (×) button.
- Tapping a row marks it read and, for `course`/`live` categories with a `relatedId`, pushes `CourseDetails` for that course.
- **Empty state:** "You're all caught up."

### Profile *(ProfileMain)*
**File:** `screens/profile/ProfileScreen.tsx` · **Route:** `ProfileMain`

- Header with title + a **Settings** gear icon (tonal, top-right) → `Settings`.
- Centered identity block: 80px avatar, name, headline, location, and an **Edit profile** outlined button → `EditProfile`.
- 2×2 stat tile grid: Completed courses, Bookmarks, Followers, Following.
- **Completed / Bookmarks** `Tabs`, each rendering a 2-column `CourseCard` grid (`useCoursesByIds(completedIds)` and `useBookmarkedCourses()` respectively), with matching empty states.
- *(Note: achievements, certificates, and downloads sections from the original design spec are not part of this screen's current build.)*

### Edit Profile
**File:** `screens/profile/EditProfileScreen.tsx` · **Route:** `EditProfile`

- Back button + title, avatar with a **Change photo** text button (mocked — shows a snackbar rather than opening a real picker).
- Form fields: Full name, Headline, Bio (multiline), Location — pre-filled from `useProfile()`.
- **Save changes** button calls `useUpdateProfile()`, shows a success snackbar, and pops back to Profile.

### Settings
**File:** `screens/profile/SettingsScreen.tsx` · **Route:** `Settings`

Grouped settings list, each group in its own rounded card:

- **Appearance** — System / Light / Dark `Chip` selector bound directly to `useThemeStore` (instant, no network call — a deliberate exception to "everything goes through the API," since theme is a device preference, not account data).
- **Language** — tapping cycles through English → Hindi → Spanish → French (`useUpdateSettings`).
- **Notifications** — 4 switches (Course / Live / Community / System) bound to `AccountSettings.notificationsEnabled`.
- **Privacy** — 2 switches (Public profile, Show learning activity).
- **Security** — "Change password" row (mocked — shows a snackbar).
- **Support** — "Help center" (mocked) and "About" (opens a dialog with app name/version/blurb).
- **Log out** — destructive outlined button at the bottom, confirmed via a `Dialog` before calling `useAuth().logout()`, which flips the auth store to `unauthenticated` and lets `RootNavigator` swap back to the Auth stack automatically.

---

## Learning tab

### My Learning *(LearningMain)*
**File:** `screens/learning/LearningScreen.tsx` · **Route:** `LearningMain`

Two segments via `Tabs`:

- **My Courses** — "In progress" and "Completed" sections (split by `user.completedCourseIds`), each course card showing live progress (`useEnrollment` per card). Empty state prompts the user to explore the catalog.
- **Explore** — search bar + horizontal category chips + a 2-column course grid over the *entire* catalog (functionally overlaps with the Home tab's `Search` screen, but is a separate in-place tab rather than a pushed screen).

### Course Details
**File:** `screens/learning/CourseDetailsScreen.tsx` · **Route:** `CourseDetails` — params: `{ courseId }` *(registered in Home, Learning, and via Notifications' course links)*

- Hero image with floating back/share/bookmark buttons over it, a level badge + "Trending" badge overlay.
- Title, subtitle, instructor row (avatar, name, title), and a stat row: rating, student count, duration, lesson count.
- **Overview / Curriculum / Reviews** `Tabs`:
  - *Overview* — expandable description ("Read more"), "What you'll learn" checklist, downloadable resources list, tag chips.
  - *Curriculum* — collapsible modules (first module open by default), each listing `LessonCard`s with completion checkmarks and a lock icon on non-preview lessons if not enrolled.
  - *Reviews* — average rating + star breakdown, then the full review list (avatar, star rating, comment).
- **Sticky CTA** pinned to the bottom: **Enroll · {price}** if not enrolled, or **Continue learning** (jumps to the last-watched or next incomplete lesson) once enrolled.
- **States:** skeleton hero+text while loading, `ErrorState` with retry if the course fails to load.

### Video Player
**File:** `screens/learning/VideoPlayerScreen.tsx` · **Route:** `VideoPlayer` — params: `{ courseId, lessonId }`, presented as a full-screen modal

- **Simulated player** (no real `react-native-video` — a static lesson thumbnail behind transport controls, with a `setInterval`-driven progress clock): play/pause, ±10s skip, tap-to-seek progress bar, and a bottom control strip with speed (`0.5×`–`2×`), quality (`Auto/1080p/720p/480p` — cosmetic only), captions toggle, and download toggle.
- Auto-marks the lesson complete when the simulated position reaches its duration; auto-saves "last watched position" after 4s of playback via a debounce-style effect.
- Below the player: **Overview / Notes / Bookmarks** `Tabs`:
  - *Overview* — lesson description, Previous/Next lesson buttons (swaps `lessonId` via `navigation.setParams` rather than pushing a new screen), and a manual "Mark as complete" button.
  - *Notes* — add a timestamped note at the current playback position; tapping a note seeks to it. Session-only (not persisted to the mock backend).
  - *Bookmarks* — one-tap "Bookmark this moment"; tapping a bookmark seeks to it. Also session-only.

---

## Community tab

### Community *(CommunityMain)*
**File:** `screens/community/CommunityScreen.tsx` · **Route:** `CommunityMain`

- **For You / Following** `Tabs` driving an infinite-scroll feed (`useCommunityFeed`, `FlatList` with `onEndReached` pagination).
- Each post renders as a `CommunityPostCard`: author row (avatar, name, headline, relative time, Follow link if not already following), optional course-community badge, post text, image/carousel media (double-tap to like, with a heart-burst animation) or a video-thumbnail placeholder, then like/comment/share/bookmark actions and a like/comment count.
- **FAB** ("+ Post", bottom-right) → pushes the full-screen `CreatePost` route.
- Tapping a post or its comment icon opens a **comments bottom sheet** (`@gorhom/bottom-sheet`): scrollable comment list (avatar, author, text, per-comment like), and a bottom composer row (avatar + text input + send button) using `BottomSheetTextInput` so the keyboard behaves correctly inside the sheet.
- **States:** per-section skeletons while the first page loads, `ErrorState` with retry, `EmptyState` ("Be the first to share something").

### Create Post
**File:** `screens/community/CreatePostScreen.tsx` · **Route:** `CreatePost` (modal presentation)

- Fixed-height header (Cancel × / centered "Create Post" title / **Post** button) sitting above a `KeyboardAvoidingView`-wrapped, scrollable compose body — see the header/keyboard layout notes in the file's own comments for why Android intentionally doesn't use a `KeyboardAvoidingView` behavior (relies on `windowSoftInputMode="adjustResize"` + generous scroll padding instead).
- Avatar + multiline text input ("Share your thoughts with the community…").
- **Add photo** (dashed-border pill, image-plus icon, `x/4` counter) appends a placeholder image to a thumbnail row, each with a small remove (×) button — there's no real device picker linked, so this mocks the pick.
- **Post** is enabled once there's text *or* at least one image; on success calls `useCreatePost()` (which infers `type: 'image'|'carousel'|'text'` from the image count) and navigates back to the feed.

---

## Removed screens

A cleanup pass removed screens that were registered but had no way to reach them from the UI (no button, link, or `navigate()` call anywhere pointed at them), plus two orphaned navigator files:

- `screens/home/ExploreScreen.tsx` — superseded by `Search` and the Learning tab's own "Explore" segment; nothing linked to its `Explore` route.
- `screens/home/SavedScreen.tsx` — duplicated the Profile screen's "Bookmarks" tab; nothing linked to its `Saved` route.
- `screens/home/CertificatesScreen.tsx` — nothing linked to its `Certificates` route (Profile has no certificates section currently).
- `navigation/NotificationsStack.tsx` / `navigation/ProfileStack.tsx` — leftover stack definitions from before Notifications/Profile/Settings moved into `HomeStack`; `AppNavigator` never mounted them.

If any of that functionality (a standalone Saved list, a Certificates screen, a richer Explore page, or a real 5-tab layout with Notifications/Profile as their own tabs) is wanted back, it's a matter of re-adding the route + a link to it — the screens themselves were straightforward.
