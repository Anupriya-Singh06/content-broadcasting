# EduBroadcast — Content Broadcasting System

A full-featured educational content broadcasting platform built with **Next.js**, **React**, and **Tailwind CSS**.

## Live Demo

> Deploy to Vercel: one click from your forked repo.  
> Demo credentials are shown on the login page.

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/your-username/content-broadcasting-system.git
cd content-broadcasting-system

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Set NEXT_PUBLIC_API_BASE_URL to your backend URL

# 4. Run development server
npm run dev
# → http://localhost:3000
```

### Demo Accounts (no backend required)

| Role      | Email                  | Password   |
|-----------|------------------------|------------|
| Teacher   | teacher@demo.com       | password   |
| Principal | principal@demo.com     | password   |

The app ships with a **fully functional mock API** (`src/lib/mockApi.js`) with seeded data so you can demo everything without a backend.

---

## Project Structure

```
src/
├── components/
│   ├── layout/          # AppLayout, Sidebar, withAuth HOC
│   ├── shared/          # ContentCard, Pagination (reused by multiple roles)
│   └── ui/              # Button, Modal, Badge, Form, Skeleton, StatCard, EmptyState
├── context/
│   └── AuthContext.js   # Auth state, login/logout, token management
├── hooks/
│   └── useContent.js    # Data-fetching hooks with loading/error/refetch
├── lib/
│   ├── httpClient.js    # Axios instance with auth + error interceptors
│   └── mockApi.js       # Drop-in mock backend with seeded data
├── pages/
│   ├── auth/login.js    # Login page with zod validation
│   ├── teacher/         # dashboard, upload, my-content
│   ├── principal/       # dashboard, pending, all-content
│   └── live/[teacherId] # Public broadcast page (no auth)
├── services/            # Service layer (auth, content, approval)
├── styles/globals.css
└── utils/helpers.js     # formatDate, validateFile, cn, debounce, etc.
```

---

## Architecture Decisions

### Service Layer
All API calls go through `src/services/*.service.js` files which delegate to `httpClient` (real) or can be swapped to `mockApi` (demo). **Zero API calls in components.**

### Authentication
- JWT stored in `localStorage`
- `AuthContext` (React Context + `useReducer`) rehydrates on mount
- `withAuth(Component, roles)` HOC guards all protected pages
- Axios request interceptor attaches the token automatically
- 401 responses globally redirect to `/auth/login`

### Role-Based Routing
| Role      | Accessible routes                                     |
|-----------|-------------------------------------------------------|
| Teacher   | `/teacher/dashboard`, `/teacher/upload`, `/teacher/my-content` |
| Principal | `/principal/dashboard`, `/principal/pending`, `/principal/all-content` |
| Public    | `/live/:teacherId`                                    |

### State Management
- Auth: React Context + useReducer (single source of truth)
- Server data: Custom `useAsync` hook (no external lib dependency)
- Form state: React Hook Form + Zod schemas
- No Redux/Zustand — complexity doesn't warrant it at this scale

### Mock API Swap
Replace `mockApi` with `httpClient`-powered services in 3 steps:
1. Open `src/pages/**/*.js`
2. Replace `import mockApi from '@/lib/mockApi'` → `import contentService from '@/services/content.service'`
3. Replace `mockApi.xxx()` calls with the matching `contentService.xxx()` calls

---

## Features

- ✅ Role-based auth with protected routes
- ✅ Teacher: upload with drag-and-drop + file preview + progress bar
- ✅ Teacher: content list with status filter & pagination
- ✅ Principal: pending approval with one-click approve/reject (modal)
- ✅ Principal: all content with search + status filter
- ✅ Public live page with auto-polling
- ✅ Skeleton loaders on all data-fetching pages
- ✅ Empty states everywhere
- ✅ Toast notifications (success/error)
- ✅ Responsive layout (mobile sidebar)
- ✅ Zod validation on all forms
- ✅ Schedule status indicator (Scheduled / Live Now / Expired)
- ✅ Pagination (client-side simulated, API-ready)

---

## Assumptions

1. The backend returns `{ token, user: { id, name, email, role } }` on login.
2. File uploads are `multipart/form-data` POST to `/content`.
3. `role` is a string: `"teacher"` or `"principal"`.
4. The live page uses `teacherId` from the URL — no auth required.
5. Rejection reason is mandatory (min 10 chars).
6. Only image files are allowed (JPG, PNG, GIF, max 10 MB).

---

## Tech Stack

| Concern              | Choice                        |
|----------------------|-------------------------------|
| Framework            | Next.js 14 (Pages Router)     |
| Language             | JavaScript (ES6+)             |
| Styling              | Tailwind CSS                  |
| Forms                | React Hook Form + Zod         |
| HTTP                 | Axios                         |
| Icons                | Lucide React                  |
| Toasts               | React Hot Toast               |
| Dates                | date-fns                      |
