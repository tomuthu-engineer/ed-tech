# Backend Specification

This document is for whoever (or whatever) builds the real backend for this app. The React Native client currently runs entirely against an **in-memory mock API** (`src/api/*.ts`, backed by `src/api/db.ts`, seeded from `src/mocks/*`). Every function in that mock layer is written to look exactly like a real network call — same inputs, same outputs, same async signature — specifically so that replacing the mock implementations with real `fetch`/`axios` calls to this backend requires **zero changes to any screen, hook, or component**.

Your job: implement a real backend (the project's own comments assume **Express.js**, but any framework that can satisfy this contract works) whose endpoints match the shapes documented below.

> Read this alongside [SCREENS.md](./SCREENS.md) (what the UI does with this data) and [README.md](./README.md) (client-side architecture). This document only covers the server side of the contract.

---

## 1. How the client is structured (so you know what you're targeting)

```
UI screens → hooks (TanStack Query) → src/api/*.ts → [TODAY: in-memory mock] → [YOUR JOB: real HTTP calls]
```

- `src/api/client.ts` — a `simulate()` wrapper every mock call goes through (adds fake latency, random errors, offline checks). **This file disappears** once real HTTP calls exist — you don't need to replicate its network-simulation behavior, only its **error shape** (see §6).
- `src/api/db.ts` — the in-memory "database." This is what a real database + business logic layer replaces.
- `src/api/{auth,courses,lessons,live,community,notifications,profile,settings}.ts` — one file per domain. Each exported object (`AuthAPI`, `CourseAPI`, ...) is the exact contract to satisfy. Function name → treat as the operation; parameters → request; return type → response body.
- Nothing above the `api/` layer (hooks, screens, stores) talks to data directly — so as long as your endpoints return what these functions currently return, the app works unmodified.

---

## 2. Data model

All fields below are required unless marked optional (`?`). IDs are opaque strings.

### User
```
id, name, email, avatarUrl, role: 'student' | 'admin'
headline, bio, location, joinedAt (ISO datetime)
streakDays, longestStreakDays, xp, level: number
followersCount, followingCount: number
enrolledCourseIds, completedCourseIds, bookmarkedCourseIds,
downloadedLessonIds, certificateIds: string[]
```
`password` is never present on the `User` object returned to the client — keep credentials server-side only.

### Instructor (embedded in Course/LiveSession, not a top-level resource today)
```
id, name, avatarUrl, title, bio: string
rating: number, studentsCount, coursesCount: number
```

### Course
```
id, title, subtitle, category, description: string
level: 'Beginner' | 'Intermediate' | 'Advanced'
coverImageUrl: string
instructor: Instructor (embedded)
rating: number, ratingCount, studentsCount: number
priceLabel: string, originalPriceLabel?: string
durationHours, lessonsCount: number
moduleIds: string[]                  // ordered
whatYouWillLearn, tags: string[]
liveSessionIds: string[]
resources: { id, title, type: 'pdf'|'link'|'code'|'slides', sizeLabel? }[]
reviewIds: string[]
isFeatured, isTrending: boolean
createdAt, updatedAt: ISO datetime
```

### Module
```
id, courseId, title: string
order: number
lessonIds: string[]                  // ordered
```

### Lesson
```
id, courseId, moduleId, title, description: string
order: number
type: 'video' | 'quiz' | 'reading'
durationSeconds: number
thumbnailUrl, videoUrl: string
isPreview: boolean                   // viewable without enrolling
```

### Enrollment (join table: one per user+course)
```
userId, courseId: string
progress: number (0..1)
lastLessonId: string | null
completedLessonIds: string[]
enrolledAt: ISO datetime
completedAt: ISO datetime | null
```

### LiveSession
```
id, title, description: string
courseId: string | null              // null = standalone session
instructor: Instructor (embedded)
scheduledAt: ISO datetime
durationMinutes: number
status: 'upcoming' | 'live' | 'ended'
coverImageUrl: string
participantsCount, maxParticipants: number
```
`status` should be derived server-side from `scheduledAt` + `durationMinutes` + "is a host actively broadcasting" rather than stored as a free-standing flag, to avoid drift.

### Post (community feed)
```
id: string
authorId, authorName, authorAvatarUrl, authorHeadline: string   // denormalized for feed read performance
courseId: string | null
communityName: string                 // e.g. "{Course title} Community" or "General Discussion"
type: 'text' | 'image' | 'carousel' | 'video'
text: string
images: string[]                      // 0 for text/video posts, 1 for image, 2-4 for carousel
videoThumbnailUrl: string | null
likesCount, commentsCount: number
isLiked, isBookmarked, isFollowingAuthor: boolean   // relative to the requesting user
isTrending: boolean
tags: string[]
createdAt: ISO datetime
```
`isLiked`/`isBookmarked`/`isFollowingAuthor` are **per-requesting-user derived fields**, not stored on the post — compute them from your likes/bookmarks/follows join tables at read time.

### Comment
```
id, postId: string
parentId: string | null               // set for a reply; null for top-level
authorId, authorName, authorAvatarUrl: string
text: string
likesCount: number
isLiked: boolean                      // relative to requesting user
createdAt: ISO datetime
```

### AppNotification
```
id, userId: string
category: 'course' | 'live' | 'community' | 'system'
title, body, iconName: string
isRead, isArchived: boolean
createdAt: ISO datetime
relatedId: string | null              // e.g. a courseId, for deep-linking
```

### Certificate
```
id, userId, courseId, courseTitle, instructorName, credentialId: string
issuedAt: ISO datetime
```

### Review
```
id, userName, avatarUrl, comment: string
rating: number (1-5)
createdAt: ISO datetime
```
Reviews are read today (`GET .../reviews`) but there's no "submit a review" endpoint in the current client — add one if/when the UI grows a review form.

### Achievement (badge)
```
id, title, description, iconName: string
tier: 'bronze' | 'silver' | 'gold' | 'platinum'
```
**Not stored per-user.** The mock computes which badges a user has "earned" on every request, from live stats (see §5). Whether you keep that computed-on-read approach or persist `user_achievements` rows (recommended once you add a "you just earned a badge!" notification) is your call — the response shape to the client is just `Achievement[]`.

### AccountSettings (one per user)
```
language: 'en' | 'hi' | 'es' | 'fr'
notificationsEnabled: { course, live, community, system: boolean }
privacy: { publicProfile, showLearningActivity: boolean }
```
Note: **theme** (light/dark/system) is intentionally *not* here — it's a device preference the client keeps locally and never syncs to the server.

---

## 3. Auth

### Endpoints (suggested REST mapping — the mock is function-based, not HTTP, so paths are ours to choose)

| Mock function | Suggested route | Notes |
|---|---|---|
| `AuthAPI.register({name, email, password})` | `POST /auth/register` | Hash the password (bcrypt/argon2). Reject if email already exists → `409` / `VALIDATION`. |
| `AuthAPI.login(email, password)` | `POST /auth/login` | Verify password hash → `401` / `UNAUTHORIZED` on mismatch. |
| `AuthAPI.requestOtp(email)` | `POST /auth/otp/request` | See below — **the mock's fixed `123456` code must not ship to production.** |
| `AuthAPI.verifyOtp(email, code)` | `POST /auth/otp/verify` | |
| `AuthAPI.resetPassword(email, newPassword)` | `POST /auth/password/reset` | Should require a verified OTP for that email first. |
| `AuthAPI.restoreSession(userId)` | `POST /auth/session/refresh` | **Security gap to close, not replicate** — see below. |
| `AuthAPI.logout()` | `POST /auth/logout` | Invalidate the refresh token server-side. |

All return a `Session`:
```
{ user: User, token: string, refreshToken: string, expiresAt: ISO datetime }
```

**Two things the mock deliberately gets wrong that you must fix for real:**

1. **Real JWTs.** The mock's "token" is a non-cryptographic placeholder (`mockjwt.<base64url payload>.dev`) purely so client code that expects a three-segment string doesn't need to change shape. Issue real signed JWTs (short-lived access token + longer-lived refresh token). Client code just stores whatever string comes back and sends it as `Authorization: Bearer <token>` — it doesn't parse the token.
2. **`restoreSession` must not take a raw `userId`.** The mock trusts a client-supplied user ID to "restore" a session (fine for a fixture, unacceptable for real auth). The real endpoint must instead accept the **stored refresh token** (sent however you prefer — body, or an httpOnly cookie) and derive the user from that, rejecting anything it didn't issue.

**OTP in production:** generate a random code, store it hashed with a short TTL (~10 min) keyed by email, and actually deliver it (email/SMS provider). `verifyOtp` checks the stored hash + expiry, not a hardcoded constant.

**Every other endpoint in this document requires a valid access token** (`Authorization: Bearer <token>`) except the auth endpoints themselves and public read endpoints you choose to leave open (course catalog browsing could reasonably be public; enrollment/progress/community actions must not be).

**Derive the current user from the token — don't trust client-supplied IDs.** The mock's `CourseAPI.enroll(userId, courseId)` etc. take `userId` as an explicit argument only because there's no real request/session context in a pure function. In your endpoints, `userId` for all "current user" operations must come from the authenticated session, never from the request body/params (except where a route is explicitly about *another* user's public profile, which the current client doesn't do).

---

## 4. Endpoints by domain

Each row: mock function signature → what it returns → suggested route. `me` in a path means "derive from the auth token."

### Courses (`CourseAPI`)
| Function | Returns | Route |
|---|---|---|
| `getCourses({query?, category?, level?})` | `Course[]` | `GET /courses?query=&category=&level=` |
| `getFeatured()` | `Course[]` | `GET /courses/featured` |
| `getTrending()` | `Course[]` | `GET /courses/trending` |
| `getCourse(courseId)` | `Course` (404 if missing) | `GET /courses/:id` |
| `getCurriculum(courseId)` | `{ modules: Module[], lessons: Lesson[] }` | `GET /courses/:id/curriculum` |
| `getReviews(courseId)` | `Review[]` | `GET /courses/:id/reviews` |
| `getLiveSessionsForCourse(courseId)` | `LiveSession[]` (upcoming/live only) | `GET /courses/:id/live-sessions` |
| `getCoursesByIds(ids[])` | `Course[]` | `POST /courses/batch { ids }` (GET with a query-string array also fine) |
| `getEnrollment(userId, courseId)` | `Enrollment \| null` | `GET /courses/:id/enrollment` (userId = me) |
| `getEnrolledCourses(userId)` | `Course[]` | `GET /me/courses/enrolled` |
| `getBookmarkedCourses(userId)` | `Course[]` | `GET /me/courses/bookmarked` |
| `enroll(userId, courseId)` | `Enrollment` (idempotent — re-enrolling returns the existing row) | `POST /courses/:id/enroll` |
| `toggleBookmark(userId, courseId)` | `{ bookmarked: boolean }` | `POST /courses/:id/bookmark/toggle` |

Search (`query`) matches (case-insensitive substring) against title, subtitle, tags, and instructor name — replicate all four fields, not just title.

### Lessons (`LessonAPI`)
| Function | Returns | Route |
|---|---|---|
| `getLessons(courseId)` | `Lesson[]`, ordered | `GET /courses/:id/lessons` |
| `getLesson(lessonId)` | `Lesson` (404 if missing) | `GET /lessons/:id` |
| `markComplete(userId, courseId, lessonId)` | `Enrollment` | `POST /courses/:courseId/lessons/:lessonId/complete` |
| `updateLastPosition(userId, courseId, lessonId)` | `Enrollment` | `POST /courses/:courseId/lessons/:lessonId/position` |
| `toggleDownload(userId, lessonId)` | `{ downloaded: boolean }` | `POST /lessons/:id/download/toggle` |

`markComplete` requires an existing enrollment (400/`VALIDATION` if the user isn't enrolled) — **see §5 for the progress/completion logic you must replicate exactly.**

### Live sessions (`LiveAPI`)
| Function | Returns | Route |
|---|---|---|
| `getSessions()` | `LiveSession[]`, sorted by `scheduledAt` | `GET /live-sessions` |
| `getUpcoming()` | `LiveSession[]` excluding `ended` | `GET /live-sessions/upcoming` |
| `getSession(id)` | `LiveSession` (404 if missing) | `GET /live-sessions/:id` |
| `join(sessionId)` | `{ joined: true, joinToken: string }`, increments `participantsCount` | `POST /live-sessions/:id/join` |

The client polls `getSession` every 30s while a live-session detail screen (not yet built) is open — expect that traffic pattern once that screen exists. `joinToken` is currently a placeholder; if you wire up a real WebRTC/streaming provider, this is where its room token would go.

### Community (`CommunityAPI`)
| Function | Returns | Route |
|---|---|---|
| `getPosts(filter, cursor)` | `{ items: Post[], nextCursor: number \| null }` | `GET /community/posts?filter=forYou\|following\|trending&cursor=0` |
| `getPost(id)` | `Post` (404 if missing) | `GET /community/posts/:id` |
| `createPost({text, images?, type?, courseId?})` | `Post` | `POST /community/posts` |
| `likePost(id)` | `{ isLiked, likesCount }` (toggle) | `POST /community/posts/:id/like/toggle` |
| `bookmarkPost(id)` | `{ isBookmarked }` (toggle) | `POST /community/posts/:id/bookmark/toggle` |
| `followAuthor(id)` | `{ isFollowing }` (toggle) | `POST /community/posts/:id/author/follow/toggle` |
| `getComments(postId)` | `Comment[]`, oldest first | `GET /community/posts/:id/comments` |
| `addComment({postId, text, parentId?})` | `Comment`, increments the post's `commentsCount` | `POST /community/posts/:id/comments` |
| `likeComment(id)` | `{ isLiked, likesCount }` (toggle) | `POST /community/comments/:id/like/toggle` |

**Pagination:** `cursor` is a plain numeric offset, page size **10**. Return `nextCursor: null` once there's nothing left. Feel free to switch to a real keyset cursor (e.g. `createdAt,id`) internally as long as the response shape stays `{ items, nextCursor }`.

**Feed filters:** `forYou` = everything; `following` = posts by authors the user follows; `trending` = posts flagged `isTrending` (today the mock sets this randomly at seed time — a real implementation should compute it from recent engagement velocity).

**`type` inference on create:** if the client sends `images`, derive `type` from the count (`0 → text` unless an explicit `type` was passed, `1 → image`, `2+ → carousel`); `video` posts aren't creatable from the current UI (no video upload flow yet).

**Follow side-effect:** following/unfollowing an author must update `isFollowingAuthor` for **every post by that author**, not just the one the user tapped Follow on — the client optimistically patches every cached post by that author, so the server's own follow/unfollow effect needs to be similarly "global for that author," not scoped to one post.

### Notifications (`NotificationAPI`)
| Function | Returns | Route |
|---|---|---|
| `getNotifications(userId, {category?, unreadOnly?, includeArchived?})` | `AppNotification[]`, newest first | `GET /me/notifications?category=&unreadOnly=&includeArchived=` |
| `markRead(id)` | `AppNotification` | `POST /notifications/:id/read` |
| `markAllRead(userId)` | `{ updated: number }` | `POST /me/notifications/read-all` |
| `archive(id)` | `AppNotification` | `POST /notifications/:id/archive` |

Archived notifications are excluded by default (`includeArchived` must be explicitly `true` to see them) — there's no "un-archive" in the current client.

**You also need to actually *generate* notifications** — the mock only seeds static rows; nothing in the mock creates a new one at runtime. At minimum, real backend logic should create a notification when: a course a user is enrolled in gets a new lesson; a live session the user might care about is starting soon; someone likes/comments on the user's post; someone follows the user; a course reaches 100% completion (pair this with certificate issuance, see §5). Respect `AccountSettings.notificationsEnabled[category]` when deciding whether to *push* a notification (the mock doesn't do this suppression at all today — this is a real gap to close, not something to replicate).

### Profile (`ProfileAPI`)
| Function | Returns | Route |
|---|---|---|
| `getProfile(userId)` | `User` | `GET /me` (or `GET /users/:id` for viewing others, if/when that's needed) |
| `updateProfile(userId, {name?, headline?, bio?, location?, avatarUrl?})` | `User` | `PATCH /me` |
| `getCertificates(userId)` | `Certificate[]` | `GET /me/certificates` |
| `getAchievements(userId)` | `Achievement[]` | `GET /me/achievements` |
| `getLearningStats(userId)` | see below | `GET /me/stats` |

`getLearningStats` returns:
```
{ streakDays, longestStreakDays, xp, level, coursesEnrolled,
  coursesCompleted, certificatesEarned, totalMinutesLearned: number }
```
`avatarUrl` update currently just accepts a URL string — there's no upload endpoint yet (the client's "Change photo" button is a placeholder). Add multipart upload + storage (S3/Cloudinary/etc.) if/when a real picker is wired up client-side.

### Settings (`SettingsAPI`)
| Function | Returns | Route |
|---|---|---|
| `getSettings(userId)` | `AccountSettings` | `GET /me/settings` |
| `updateSettings(userId, patch)` | `AccountSettings` (deep-merged) | `PATCH /me/settings` |

`updateSettings` is a **deep merge**, not a replace — a patch containing only `{ notificationsEnabled: { live: false } }` must leave `course`/`community`/`system` and all of `privacy` untouched.

---

## 5. Business logic to replicate exactly

These aren't obvious from the data model alone — get them wrong and the client will show inconsistent progress/badges.

**Enrollment progress:**
```
progress = completedLessonIds.length / totalLessonsInCourse
```
recomputed every time a lesson is marked complete (not incrementally). When `progress` reaches `1`:
- set `enrollment.completedAt = now` (only if not already set — don't overwrite on subsequent no-op completions)
- add `courseId` to `user.completedCourseIds` (if not already present)
- **this is also the natural trigger point for certificate issuance** — the mock does *not* auto-generate a certificate on completion (certificates are just seeded separately), which is arguably a gap. Recommend: on first transition to `completedAt`, create a `Certificate` row and a `course` notification.

**Achievements are computed, not stored**, from live user stats:
| id | condition |
|---|---|
| `ach_first_lesson` | `xp > 0` |
| `ach_week_streak` | `longestStreakDays >= 7` |
| `ach_month_streak` | `longestStreakDays >= 30` |
| `ach_first_course` | `completedCourseIds.length >= 1` |
| `ach_three_courses` | `completedCourseIds.length >= 3` |
| `ach_community` | `followersCount > 0` |
| `ach_popular_post` | `followersCount >= 200` |
| `ach_level_10` | `level >= 10` |
| `ach_live_attendee`, `ach_early_bird` | **never granted** — defined but no condition wired up in the mock |

⚠️ Known mock bug worth *not* replicating as-is: the "Rising Star" badge (`ach_popular_post`) is described to users as *"a post reached 100+ likes"* but is actually gated on `followersCount >= 200`, which has nothing to do with post likes. If you implement this for real, gate it on actual post like-counts as the copy promises.

**XP/level/streak mutation:** nothing in the current mock API *writes* to `xp`, `level`, `streakDays`, or `longestStreakDays` — they're seeded once and read-only from the client's perspective. A real backend should own this: award XP for lesson completions/quizzes, increment `streakDays` on each day with activity (reset on a missed day, track `longestStreakDays` as the running max), and derive `level` from XP thresholds. None of that logic exists to copy from the mock — it's a green field.

**Community "type" auto-detection**, **feed pagination**, and **follow-is-global-per-author** are covered in §4 above — repeated here only as a reminder these are logic, not just data shape.

---

## 6. Error contract

The client's `ApiError` has a `code` and a human-readable `message`:

```ts
type ApiErrorCode = 'OFFLINE' | 'NOT_FOUND' | 'UNAUTHORIZED' | 'VALIDATION' | 'SERVER';
```

`OFFLINE` is purely a client-side condition (no network) and will never come from your server. Map the rest to HTTP status + a JSON error body the client can translate back into this shape, e.g.:

```json
{ "code": "NOT_FOUND", "message": "This course could not be found." }
```
| Code | Suggested HTTP status |
|---|---|
| `NOT_FOUND` | 404 |
| `UNAUTHORIZED` | 401 |
| `VALIDATION` | 400 / 422 |
| `SERVER` | 500 |

TanStack Query on the client already retries idempotent `GET`s automatically and never retries `OFFLINE`/`UNAUTHORIZED` — you don't need retry logic server-side, just correct, consistent status codes.

---

## 7. Seed data expectations

For a demo/staging environment to feel comparable to what's in `src/mocks/` today:

- **6 users** (5 students + 1 admin) — one of them (`ananya.sharma@demo.app` in the mock) is the "hero" demo account with realistic enrollment/streak/certificate data already populated.
- **8 courses**, ~120 lessons total across them (organized into 4-6 modules per course), 6 instructors.
- **10 live sessions** — a mix of `upcoming`/`live`/`ended`, some linked to a course, some standalone.
- **~50 community posts**, **~250 comments** (weighted so some posts have long threads, most have a few).
- **~40 notifications** for the demo user, spread across all four categories.
- A couple of pre-issued **certificates** for completed courses, so the Profile screen isn't empty on first login.

Exact counts don't need to match — the point is "enough volume that lists scroll, pagination is exercised, and empty states aren't the default experience."

---

## 8. Assets

All images/video today are placeholder URLs from public services (`picsum.photos` for covers/thumbnails, `i.pravatar.cc` for avatars, Google's public `gtv-videos-bucket` sample clips for lesson video). None of that is real infrastructure — plan for real object storage + CDN for course art, avatars, and post images once uploads are real, and a real video pipeline (encoding/HLS/DRM as needed) once the video player stops being simulated.
