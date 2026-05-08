# BroadcastEd – Content Broadcasting System

A full-featured educational content broadcasting platform built with **Next.js 14 (App Router)**, **Tailwind CSS**, and **JavaScript**.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm / yarn / pnpm

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd content-broadcasting

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Credentials

Use the **Quick Demo Access** buttons on the login page, or enter manually:

| Role      | Email                      | Password      |
|-----------|----------------------------|---------------|
| Teacher   | `teacher@school.com`       | `teacher123`  |
| Teacher 2 | `teacher2@school.com`      | `teacher123`  |
| Principal | `principal@school.com`     | `principal123`|

---

## 🌐 Public Live Page

Students (no login required) can view live content at:

```
http://localhost:3000/live/teacher-1
http://localhost:3000/live/teacher-2
```

---

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── (auth)/login/             # Authentication page
│   ├── (dashboard)/              # Protected dashboard group
│   │   ├── layout.jsx            # Auth guard + sidebar wrapper
│   │   ├── teacher/              # Teacher pages
│   │   │   ├── page.jsx          # Dashboard
│   │   │   ├── upload/           # Content upload
│   │   │   └── my-content/       # My content list
│   │   └── principal/            # Principal pages
│   │       ├── page.jsx          # Dashboard
│   │       ├── pending/          # Approval queue
│   │       └── all-content/      # Full content table
│   ├── live/[teacherId]/         # Public broadcast page
│   ├── globals.css
│   └── layout.jsx                # Root layout + providers
│
├── components/
│   ├── ui/                       # Reusable UI primitives
│   │   ├── Button.jsx
│   │   ├── Input.jsx             # Input, Textarea, Select
│   │   └── index.jsx             # Card, Badge, Skeleton, StatCard, EmptyState, Modal
│   ├── layout/
│   │   ├── Sidebar.jsx           # Navigation sidebar
│   │   └── DashboardLayout.jsx   # Page layout wrapper
│   └── content/
│       ├── ContentCard.jsx       # Card view for content
│       └── ContentTable.jsx      # Table view for content
│
├── context/
│   └── AuthContext.jsx           # Global auth state (React Context + useReducer)
│
├── hooks/
│   └── useAsync.js               # useAsync + useMutation hooks
│
├── services/                     # ★ All API calls live here
│   ├── auth.service.js           # Login, logout, session management
│   ├── content.service.js        # Content CRUD operations
│   └── approval.service.js       # Approve / reject workflow
│
├── utils/
│   ├── validators.js             # Zod schemas
│   └── helpers.js                # Formatting, status config, etc.
│
└── lib/
    ├── apiClient.js              # Axios instance with interceptors
    ├── mockData.js               # Mock users, content, subjects
    └── utils.js                  # cn() helper
```

---

## 🏗️ Architecture Decisions

### Authentication Flow
1. User submits login form → `auth.service.login()` is called
2. Credentials validated against mock store (replace with `POST /api/auth/login`)
3. JWT token stored in `localStorage` under `cbs_token`
4. User object stored under `cbs_user`
5. `AuthContext` rehydrates session on page load via `getSession()`
6. Axios interceptor automatically attaches `Authorization: Bearer <token>` to every request
7. 401 responses trigger automatic logout + redirect to `/login`

### Role-Based Routing
- Route groups `(auth)` and `(dashboard)` separate public and protected areas
- The `(dashboard)/layout.jsx` checks auth state and redirects unauthenticated users to `/login`
- Each dashboard page checks the user role and redirects if wrong (e.g., a teacher visiting `/principal`)
- The sidebar renders role-appropriate navigation links

### API / Service Layer
- **No API calls inside components** — all data fetching goes through `services/`
- `auth.service.js` → authentication operations
- `content.service.js` → content CRUD, filtering, stats
- `approval.service.js` → approve/reject workflow
- `apiClient.js` (Axios) is pre-configured and ready to point at a real backend (change `NEXT_PUBLIC_API_URL`)

### State Management
- **Local UI state**: `useState` for filters, modals, form state
- **Global auth state**: React Context + `useReducer` (`AuthContext`)
- **Server state**: Custom `useAsync` hook (mirrors React Query patterns) with loading/error/data states
- No heavy external state libraries needed at this scale

### Performance
- `useMemo` for expensive list filtering
- `useCallback` for stable mutation handlers
- Next.js `Image` with `fill` + `object-cover` for optimised rendering
- Skeleton loaders prevent layout shift during loading
- Content list handles 500–1000 items via client-side filter (no virtual scrolling needed at mock scale; add `react-window` for production)

---

## 🔄 Replacing Mock API with Real Backend

1. Set `NEXT_PUBLIC_API_URL=https://your-api.com` in `.env.local`
2. Remove mock logic from `src/lib/mockData.js`
3. Replace mock implementations in service files with real `apiClient` calls, e.g.:

```js
// Before (mock)
export async function login({ email, password }) {
  await delay(800);
  const user = MOCK_USERS.find(...);
  // ...
}

// After (real API)
export async function login({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  saveSession(data.token, data.user);
  return data;
}
```

---

## ✅ Features Implemented

- [x] Authentication with role-based redirect
- [x] Teacher dashboard with stats
- [x] Content upload with drag-and-drop, file preview, validation (type + size)
- [x] My Content page with search + status filters
- [x] Principal dashboard
- [x] Pending approvals with approve/reject modal
- [x] All content table with filters + inline actions
- [x] Public live broadcast page with auto-polling (30s)
- [x] Multi-content carousel with auto-rotation
- [x] Skeleton loaders throughout
- [x] Empty states for all data views
- [x] Loading / error / success states
- [x] Toast notifications
- [x] Responsive layout (mobile sidebar drawer)
- [x] Form validation with Zod + React Hook Form
- [x] Scheduling status indicators (Scheduled / Active / Expired)
- [x] Service layer separation
- [x] Dedicated API client with interceptors

---

## 📦 Tech Stack

| Tech               | Purpose                        |
|--------------------|--------------------------------|
| Next.js 14         | Framework (App Router)         |
| Tailwind CSS       | Styling                        |
| React Hook Form    | Form management                |
| Zod                | Schema validation              |
| Axios              | HTTP client                    |
| react-hot-toast    | Toast notifications            |
| lucide-react       | Icons                          |
| date-fns           | Date formatting                |
| clsx + tw-merge    | Conditional class merging      |

---

## 🔧 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:4000  # Backend API base URL
```

---

## 📝 Assumptions

1. File uploads use base64 data URLs in the mock; production should upload to S3/CDN and store the URL
2. The live page auto-refreshes every 30 seconds (configurable via `POLL_INTERVAL` constant)
3. "Active" content is determined client-side by comparing `startTime`/`endTime` with `Date.now()`
4. Rotation duration is in seconds and controls how long each content slide is shown before advancing
5. Session tokens are stored in `localStorage`; for higher security, use `httpOnly` cookies in production
6. The in-memory mock store resets on page refresh; this is expected for a frontend-only demo
