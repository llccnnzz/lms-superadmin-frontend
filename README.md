# 🎓 LMS Super Admin Frontend

Modern, responsive admin dashboard for managing Learning Management System instances built with React, TypeScript, and Vite.

## ✨ Features

### 🔐 Authentication
- Secure login with JWT tokens
- Forgot password & reset functionality
- Auto token refresh
- Protected routes

### 📊 Dashboard
- Instance statistics (Total, Active, Inactive, Uptime)
- Recent instances list
- Activity timeline
- Quick action buttons

### 🖥️ Instance Management
- Full CRUD operations
- Search & pagination
- Status monitoring (Online/Offline/Installing)
- Health check integration
- Logo upload support

### 📚 Content Management
- **Courses:** Create, edit, delete courses
- **Quizzes:** Create quizzes with dynamic questions
- Tab-based interface
- Assignment to instances

### 📊 Monitoring
- Activity logs with filtering (Info/Success/Warning/Error)
- Search functionality
- Export logs capability
- Real-time event tracking

### 👥 Access Control
- User instance management
- Operator creation per instance
- Role assignment (Admin/Operator)
- Status management (Active/Inactive)

### 📧 Invitations
- Send admin invitations
- Track invitation status (Pending/Accepted/Expired)
- Resend pending invites
- Invitation management

### 👤 Profile Settings
- Profile photo upload
- Change password
- Account information display
- Security tips

### 🔔 Notifications
- Real-time notifications
- Mark as read/unread
- Delete notifications
- Type-based filtering

## 🛠️ Tech Stack

- **Framework:** React 18.3 + TypeScript 5.8
- **Build Tool:** Vite 7.2
- **Routing:** React Router v6
- **State Management:** Zustand + TanStack Query v5
- **Forms:** React Hook Form + Zod
- **Styling:** TailwindCSS v4
- **UI Components:** shadcn/ui (Radix UI)
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Animations:** Framer Motion (optional)
- **Toasts:** Sonner

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (recommended: 20+)
- npm or yarn
- Backend API running on `http://localhost:8080`

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd lms-superadmin-frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_APP_NAME=LMS Super Admin
VITE_APP_VERSION=1.0.0
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_NOTIFICATIONS=true
```

## 📦 Scripts

```bash
# Development
npm run dev          # Start dev server (http://localhost:5173)

# Build
npm run build        # Build for production
npm run preview      # Preview production build

# Linting
npm run lint         # Run ESLint
```

## 📁 Project Structure

```
src/
├── api/              # API client & services
│   ├── client.ts     # Axios instance with interceptors
│   ├── auth.service.ts
│   ├── instance.service.ts
│   └── course.service.ts
├── components/
│   ├── ui/           # Reusable UI components
│   ├── layout/       # Layout components (Sidebar, Navbar)
│   └── common/       # Common components (ProtectedRoute)
├── pages/            # Page components
│   ├── login.page.tsx
│   ├── dashboard.page.tsx
│   ├── instances.page.tsx
│   ├── bank-course.page.tsx
│   ├── monitor.page.tsx
│   ├── access-control.page.tsx
│   ├── invites.page.tsx
│   ├── profile.page.tsx
│   └── notifications.page.tsx
├── stores/           # Zustand stores
│   └── auth.store.ts
├── types/            # TypeScript type definitions
├── lib/              # Utilities
├── config/           # Configuration files
└── App.tsx           # Main app component
```

## 🎨 Design System

### Colors
- **Primary:** Blue-600 (#2563eb)
- **Success:** Green-600
- **Warning:** Yellow-600
- **Error:** Red-600
- **Background:** Slate-50 / Slate-950 (dark)

### Components
- Consistent rounded corners (8px)
- Shadow system (sm, md, lg)
- Smooth transitions (200ms)
- Responsive breakpoints (sm, md, lg, xl)

## 🔑 Key Features

### Authentication Flow
1. User logs in with email & password
2. JWT tokens stored in localStorage
3. Auto token refresh on 401
4. Redirect to login on auth failure

### API Integration
- Centralized axios client
- Auto token injection
- Type-safe API calls
- Error handling
- Loading states

### Form Validation
- Zod schema validation
- Real-time error display
- Type-safe form data
- Required field indicators

## 📊 Statistics

```
Total Files:        60+ files
Lines of Code:      ~6,000 lines
Components:         25+ components
Pages:              9 pages
API Services:       3 services
Build Time:         ~8 seconds
Bundle Size:        ~452 KB (136 KB gzipped)
```

## 🧪 Testing

```bash
# Unit tests (if implemented)
npm run test

# E2E tests (if implemented)
npm run test:e2e
```

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

The build artifacts will be in the `dist/` directory.

### Deploy to Vercel

```bash
vercel --prod
```

### Deploy to Netlify

```bash
netlify deploy --prod
```

## 📝 API Endpoints

All API calls are made to the backend at:
- Base URL: `http://localhost:8080/api/v1`

Key endpoints:
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh token
- `GET /instances` - List instances
- `POST /instances` - Create instance
- `GET /courses` - List courses
- `GET /quizzes` - List quizzes
- `GET /notifications` - List notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 👨‍💻 Development Timeline

**7-Day Sprint:**
- Day 1: Foundation & Architecture
- Day 2: Authentication Flow
- Day 3: Layout & Dashboard
- Day 4: Instances Management
- Day 5: Bank Course & Quiz
- Day 6: Monitor, Access Control & Invites
- Day 7: Profile, Notifications & Polish

## 🎯 Future Enhancements

- [ ] Real-time WebSocket notifications
- [ ] Dark mode toggle
- [ ] Advanced filtering & sorting
- [ ] Bulk operations
- [ ] Export to CSV/Excel
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app (React Native)

## 📧 Support

For support, email: admin@lms-superadmin.com

---

Built with ❤️ using React + TypeScript + Vite
