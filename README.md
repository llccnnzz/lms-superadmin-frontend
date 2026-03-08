# 🎓 LMS Superadmin Frontend

<p align="center">
  <strong>Admin Dashboard untuk Platform Manajemen LMS Multi-Sekolah</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19.1">
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9">
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5.4">
  <img src="https://img.shields.io/badge/TailwindCSS-4.1-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS 4.1">
</p>

---

## 📋 Daftar Isi

- [Tentang Project](#-tentang-project)
- [Fitur Utama](#-fitur-utama)
- [Tech Stack](#-tech-stack)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Development](#-development)
- [Project Structure](#-project-structure)
- [Routing](#-routing)
- [Docker Deployment](#-docker-deployment)

---

## 🎯 Tentang Project

**LMS Superadmin Frontend** adalah admin dashboard berbasis React untuk mengelola platform Learning Management System (LMS) **multi-sekolah**. Dashboard ini berfungsi sebagai **control center** yang memungkinkan superadmin untuk:

- 🏫 Mengelola instance LMS sekolah
- 📚 Mendistribusikan course dan quiz template
- 👨‍💼 Mengatur admin sekolah
- 📊 Monitoring kesehatan server real-time
- 🎯 Manajemen kompetensi (KI/KD)
- 📝 Audit trail aktivitas

### 🌟 Konsep Multi-Tenant

Setiap sekolah memiliki **instance LMS terpisah** yang di-deploy ke server mereka sendiri. Dashboard ini memungkinkan:
- **Provisioning Otomatis** - Install LMS baru via SSH
- **Content Distribution** - Distribusi course, quiz, materi ajar
- **Centralized Monitoring** - Pantau semua instance dari satu tempat
- **Access Control** - Kelola admin per instance

---

## ✨ Fitur Utama

### 🔐 Authentication & Authorization
- ✅ **Login/Logout** - JWT-based authentication dengan auto-refresh
- ✅ **Forgot Password** - Email-based password reset
- ✅ **Reset Password** - Set password baru dengan token
- ✅ **Invite System** - Accept invitation untuk operator baru

### 📊 Dashboard
- ✅ **Overview Statistics** - Total instances, courses, quizzes
- ✅ **Recent Activities** - Aktivitas terbaru di platform
- ✅ **Quick Actions** - Shortcut ke fitur utama

### 🏫 Instance Management
- ✅ **CRUD Instances** - Kelola data sekolah (nama, subdomain, server)
- ✅ **Installation Monitoring** - Track status instalasi via SSH
- ✅ **Health Check** - Monitor status online/offline instance
- ✅ **Logo Upload** - Upload logo sekolah dengan image cropping
- ✅ **Suspend/Reactivate** - Kontrol status instance

### 📚 Bank Course (Course Library)
- ✅ **Courses Tab** - CRUD course templates
- ✅ **Quizzes Tab** - CRUD quiz templates dengan questions
- ✅ **Competence Tab** - Manajemen KI/KD (Kompetensi Inti/Dasar)
- ✅ **Teaching Materials** - Template materi ajar per course

### 📖 Course Management
- ✅ **Create Course** - Buat template mata pelajaran
- ✅ **Edit Course** - Update informasi course
- ✅ **Delete Course** - Hapus course template
- ✅ **Teaching Materials** - Nested CRUD materi ajar
- ✅ **Assign Course** - 3-step wizard untuk assign ke instance
  - Step 1: Pilih instance target
  - Step 2: Mapping (class groups, teachers, subject, semester)
  - Step 3: Konfirmasi dan assign via SSH
- ✅ **Assignment Status** - Track status assignment real-time

### 📝 Quiz Management
- ✅ **Create Quiz** - Buat template quiz
- ✅ **Manage Questions** - CRUD pertanyaan dengan multiple options
- ✅ **Edit Quiz** - Update informasi quiz
- ✅ **Delete Quiz** - Hapus quiz template
- ✅ **Assign Quiz** - Wizard untuk assign ke instance
  - Select courses dari target instance
  - Schedule dengan start/end date
  - Background processing status
- ✅ **Assignment Status** - Monitor status assignment

### 🎯 Competence Management (KI/KD)
- ✅ **Core Competence (KI)** - 4 KI read-only (standar nasional)
- ✅ **Basic Competence (KD)** - CRUD KD dengan auto-increment code
- ✅ **Filter by KI & Semester** - Query KD berdasarkan KI dan semester
- ✅ **Competence Selector** - Select KD untuk course

### 👨‍💼 Access Control (Admin Sekolah)
- ✅ **List Admins** - Fetch admin dari instance via SSH
- ✅ **Assign Admin** - Assign existing admin ke instance
- ✅ **Create Admin** - Buat admin baru via SSH + kirim email
- ✅ **Remove Admin** - Hapus admin dari instance

### 📊 Server Monitoring
- ✅ **System Metrics** - CPU, Memory, Disk usage
- ✅ **Response Time** - Track response time per instance
- ✅ **Uptime Percentage** - Calculate uptime percentage
- ✅ **Historical Charts** - Grafik monitoring historical
- ✅ **Manual Refresh** - Refresh data monitoring on-demand
- ✅ **Refresh All** - Refresh semua instance sekaligus

### 👥 Invitations
- ✅ **Invite Operators** - Kirim undangan via email
- ✅ **Resend Invitation** - Kirim ulang email invite
- ✅ **Edit Invitation** - Update data invite
- ✅ **Delete Invitation** - Hapus invite
- ✅ **Track Status** - Monitor status invite (pending/accepted)

### 👤 Profile Management
- ✅ **Update Profile** - Edit nama dan email
- ✅ **Change Password** - Ganti password dengan validasi
- ✅ **Upload Photo** - Upload foto profil dengan crop

### 🔔 Notifications
- ✅ **Real-time Panel** - Notification panel di navbar
- ✅ **Unread Count** - Badge jumlah notifikasi belum dibaca
- ✅ **Mark as Read** - Tandai satu atau semua sebagai dibaca
- ✅ **Delete** - Hapus notifikasi
- ✅ **Full Page** - Halaman lengkap semua notifikasi

---

## 🛠️ Tech Stack

### Frontend Framework
- **React 19.1** - UI library dengan latest features
- **TypeScript 5.9** - Type-safe JavaScript
- **Vite 5.4** - Lightning-fast build tool

### Routing & Navigation
- **React Router DOM 7.9** - Client-side routing

### State Management
- **Zustand 5.0** - Lightweight state management (auth store)
- **TanStack React Query 5.90** - Server state management
  - Automatic caching
  - Background refetching
  - Optimistic updates
  - Mutation dengan cache invalidation

### Forms & Validation
- **React Hook Form 7.66** - Performant form library
- **Zod 4.1** - TypeScript-first schema validation
- **@hookform/resolvers** - Zod resolver untuk React Hook Form

### Styling & UI
- **TailwindCSS 4.1** - Utility-first CSS framework
- **Radix UI** - Headless UI components
  - Avatar, Select, Switch, Tooltip
- **shadcn/ui** - Re-usable components built on Radix UI
  - 14 UI components (Button, Card, Dialog, Input, dll)
- **Framer Motion 12.23** - Animation library

### HTTP & API
- **Axios 1.13** - HTTP client dengan interceptors
  - Auto-attach JWT token
  - Auto-refresh token on 401
  - Request/response interceptors

### Icons & Charts
- **Lucide React 0.552** - Beautiful icon library
- **Recharts 3.4** - Composable charting library

### Utilities
- **date-fns 4.1** - Modern date utility library
- **clsx + tailwind-merge** - Conditional className utility
- **react-easy-crop 5.5** - Image cropping component
- **Sonner 2.0** - Toast notifications

### Development Tools
- **ESLint 9.36** - Code linting
- **TypeScript ESLint 8.45** - TypeScript linting rules
- **Autoprefixer 10.4** - PostCSS plugin untuk vendor prefixes

---

## 🚀 Instalasi

### Prerequisites

- **Node.js 20+** - [Download](https://nodejs.org/)
- **npm** atau **yarn** - Package manager
- **Git** - Version control

### Step 1: Clone Repository

```bash
git clone https://github.com/llccnnzz/lms-superadmin-frontend.git
cd lms-superadmin-frontend
```

### Step 2: Install Dependencies

```bash
npm install
# atau
yarn install
```

### Step 3: Setup Environment

```bash
cp .env.example .env
# Edit .env sesuai konfigurasi backend API Anda
```

### Step 4: Start Development Server

```bash
npm run dev
# atau
yarn dev
```

Aplikasi akan berjalan di: **http://localhost:5173**

---

## ⚙️ Konfigurasi

### Environment Variables

Edit file `.env` dan sesuaikan konfigurasi berikut:

#### API Configuration
Konfigurasikan base URL backend API:
```env
VITE_API_BASE_URL=<backend-api-url>
```

#### Application
Konfigurasikan informasi aplikasi:
```env
VITE_APP_NAME=LMS Super Admin
VITE_APP_VERSION=1.0.0
```

#### Features
Konfigurasikan fitur yang diaktifkan:
```env
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_NOTIFICATIONS=true
```

**Catatan:** Semua environment variable harus diawali dengan `VITE_` agar bisa diakses di client-side.

---

## 💻 Development

### Development Commands

```bash
# Start development server (hot reload)
npm run dev

# Build for production
npm run build

# Build dengan TypeScript type checking
npm run build:check

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Code Structure Best Practices

- **Components** - Reusable UI components
- **Pages** - Route-level components
- **Hooks** - Custom React Query hooks untuk data fetching
- **API Services** - Axios service layer
- **Types** - TypeScript type definitions
- **Stores** - Zustand stores untuk global state
- **Utils** - Helper functions

---

## 📁 Project Structure

```
lms-superadmin-frontend/
├── src/
│   ├── api/                         # API Services (12 files)
│   │   ├── client.ts               # Axios instance + interceptors
│   │   ├── auth.service.ts         # Authentication API
│   │   ├── instance.service.ts     # Instance management API
│   │   ├── course.service.ts       # Course API
│   │   ├── quiz.service.ts         # Quiz API
│   │   ├── competence.service.ts   # KI/KD API
│   │   ├── dashboard.service.ts    # Dashboard stats API
│   │   ├── monitoring.service.ts   # Server monitoring API
│   │   ├── invite.service.ts       # Invitation API
│   │   ├── notification.service.ts # Notification API
│   │   ├── user-instance.service.ts # Access control API
│   │   └── teaching-material-template.service.ts
│   │
│   ├── components/                  # React Components
│   │   ├── ui/                     # shadcn/ui components (14)
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── tooltip.tsx
│   │   │
│   │   ├── layout/                 # Layout components
│   │   │   ├── main-layout.tsx    # Main app layout
│   │   │   ├── sidebar.tsx        # Sidebar navigation
│   │   │   └── navbar.tsx         # Top navbar
│   │   │
│   │   ├── common/                 # Common components
│   │   │   └── protected-route.tsx # Route protection
│   │   │
│   │   ├── courses/                # Course components (7)
│   │   │   ├── CreateCourseForm.tsx
│   │   │   ├── AssignCourseButton.tsx
│   │   │   ├── AssignCourseWizard.tsx
│   │   │   ├── AssignmentStatusModal.tsx
│   │   │   ├── TeachingMaterialTemplateDialog.tsx
│   │   │   └── TeachingMaterialTemplatesList.tsx
│   │   │
│   │   ├── quizzes/                # Quiz components (7)
│   │   │   ├── CreateQuizForm.tsx
│   │   │   ├── EditQuizForm.tsx
│   │   │   ├── ManageQuestionsDialog.tsx
│   │   │   ├── AssignQuizButton.tsx
│   │   │   ├── AssignQuizWizard.tsx
│   │   │   └── QuizAssignmentStatusModal.tsx
│   │   │
│   │   ├── competence/             # KI/KD components (3)
│   │   │   ├── CompetenceManagement.tsx
│   │   │   ├── CompetenceSelector.tsx
│   │   │   └── CreateBasicCompetenceDialog.tsx
│   │   │
│   │   ├── access-control/         # Access control components
│   │   │   ├── CreateAdminModal.tsx
│   │   │   └── SelectUserModal.tsx
│   │   │
│   │   ├── monitoring/             # Monitoring components
│   │   │   └── InstanceDetailModal.tsx
│   │   │
│   │   ├── dashboard/              # Dashboard components
│   │   │   └── stats-card.tsx
│   │   │
│   │   ├── ImageCropDialog.tsx     # Image cropping dialog
│   │   └── PasswordStrengthIndicator.tsx
│   │
│   ├── hooks/                       # Custom React Query Hooks (11)
│   │   ├── use-courses.ts          # Course data fetching
│   │   ├── use-quiz.ts             # Quiz data fetching
│   │   ├── use-instances.ts        # Instance data fetching
│   │   ├── use-competence.ts       # KI/KD data fetching
│   │   ├── use-dashboard.ts        # Dashboard stats
│   │   ├── use-monitoring.ts       # Monitoring data
│   │   ├── use-invites.ts          # Invitation data
│   │   ├── use-notifications.ts    # Notification data
│   │   ├── use-user-instances.ts   # Access control data
│   │   ├── use-teaching-material-templates.ts
│   │   └── use-debounce.ts         # Debounce utility hook
│   │
│   ├── pages/                       # Page Components (13)
│   │   ├── LoginPage.tsx           # Login page
│   │   ├── ForgotPasswordPage.tsx  # Forgot password
│   │   ├── ResetPasswordPage.tsx   # Reset password
│   │   ├── ActivateInvitePage.tsx  # Accept invitation
│   │   ├── DashboardPage.tsx       # Main dashboard
│   │   ├── InstancesPage.tsx       # Instance management
│   │   ├── BankCoursePage.tsx      # Course library (tabs)
│   │   ├── ManageTeachingMaterialsPage.tsx
│   │   ├── MonitorPage.tsx         # Server monitoring
│   │   ├── AccessControlPage.tsx   # Admin management
│   │   ├── InvitesPage.tsx         # Invitations
│   │   ├── ProfilePage.tsx         # User profile
│   │   └── NotificationsPage.tsx   # All notifications
│   │
│   ├── stores/                      # Zustand Stores
│   │   └── auth.store.ts           # Auth state (user, tokens)
│   │
│   ├── types/                       # TypeScript Types (14)
│   │   ├── api.types.ts            # API response types
│   │   ├── auth.types.ts           # Auth types
│   │   ├── instance.types.ts       # Instance types
│   │   ├── course.types.ts         # Course types
│   │   ├── quiz.types.ts           # Quiz types
│   │   ├── competence.types.ts     # KI/KD types
│   │   ├── dashboard.types.ts      # Dashboard types
│   │   ├── monitoring.types.ts     # Monitoring types
│   │   ├── invite.types.ts         # Invitation types
│   │   ├── notification.types.ts   # Notification types
│   │   ├── user-instance.types.ts  # Access control types
│   │   ├── activity.types.ts       # Activity log types
│   │   ├── teaching-material.types.ts
│   │   └── index.ts                # Type exports
│   │
│   ├── config/                      # Configuration
│   │   └── api.config.ts           # API endpoints config
│   │
│   ├── lib/                         # Libraries
│   │   └── utils.ts                # Utility functions
│   │
│   ├── utils/                       # Helper Functions
│   │
│   ├── assets/                      # Static Assets
│   │
│   ├── App.tsx                      # Root component
│   ├── main.tsx                     # Entry point
│   └── index.css                    # Global styles
│
├── public/                          # Public Static Assets
│   └── lms-logo.png                # App logo
│
├── Dockerfile                       # Docker build config
├── nginx.conf                       # Nginx config for production
├── vite.config.ts                   # Vite configuration
├── tailwind.config.js               # TailwindCSS configuration
├── tsconfig.json                    # TypeScript configuration
├── eslint.config.js                 # ESLint configuration
├── postcss.config.js                # PostCSS configuration
└── package.json                     # Dependencies & scripts
```

---

## 🗺️ Routing

### Public Routes
| Route | Component | Description |
|---|---|---|
| `/login` | LoginPage | User authentication |
| `/forgot-password` | ForgotPasswordPage | Request password reset |
| `/reset-password` | ResetPasswordPage | Set new password dengan token |
| `/activate-invite` | ActivateInvitePage | Accept invitation |

### Protected Routes (Require Authentication)
| Route | Component | Description |
|---|---|---|
| `/dashboard` | DashboardPage | Main dashboard dengan stats |
| `/instances` | InstancesPage | Manage LMS instances |
| `/bank-course` | BankCoursePage | Course library (3 tabs) |
| `/courses/:id/teaching-materials` | ManageTeachingMaterialsPage | Materials per course |
| `/monitor` | MonitorPage | Server monitoring |
| `/access-control` | AccessControlPage | Instance admin management |
| `/invites` | InvitesPage | User invitations |
| `/profile` | ProfilePage | User profile & settings |
| `/notifications` | NotificationsPage | All notifications |

---

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t lms-superadmin-frontend .
```

### Run Container

```bash
docker run -d -p 80:80 --name lms-frontend lms-superadmin-frontend
```

### Docker Compose Example

```yaml
services:
  frontend:
    build: ./lms-superadmin-frontend
    ports:
      - "3000:80"
    environment:
      - VITE_API_BASE_URL=http://api:8080/api/v1
    depends_on:
      - api
```

### Nginx Configuration

Production build menggunakan Nginx untuk serving static files. Konfigurasi ada di `nginx.conf`:
- Gzip compression enabled
- SPA routing support (fallback ke index.html)
- Cache headers untuk static assets

---

## 🔒 Security

### Authentication Flow
1. **Login** → Store access token & refresh token di localStorage
2. **API Request** → Axios interceptor attach Bearer token
3. **401 Response** → Auto-refresh token
4. **Refresh Failed** → Clear tokens & redirect to login

### Protected Routes
Semua route kecuali public routes dilindungi dengan `ProtectedRoute` component yang:
- Check authentication status dari Zustand store
- Redirect ke `/login` jika tidak authenticated
- Allow access jika authenticated

### Token Management
- **Access Token** - Short-lived (15 menit)
- **Refresh Token** - Long-lived (7 hari)
- **Auto-refresh** - Otomatis refresh saat access token expired

---

## 🤝 Kontribusi

Project ini dikembangkan sebagai frontend untuk platform LMS multi-sekolah. Kontribusi dan saran sangat diterima!

### Development Guidelines

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

### Code Style

- Follow **React best practices**
- Use **TypeScript** untuk type safety
- Use **React Hook Form + Zod** untuk forms
- Use **TanStack React Query** untuk data fetching
- Use **Zustand** untuk global state (minimal usage)
- Follow **component composition** pattern

---

## 📄 Lisensi

Project ini adalah proprietary software.

---

## 📞 Kontak & Support

Untuk pertanyaan, bug report, atau feature request, silakan hubungi tim development.

---

<p align="center">
  <strong>Dibuat dengan ❤️ untuk digitalisasi pendidikan Indonesia</strong>
</p>

<p align="center">
  <strong>Version:</strong> 1.0.0 | <strong>Last Updated:</strong> Maret 2026 | <strong>Production Ready:</strong> ✅
</p>
