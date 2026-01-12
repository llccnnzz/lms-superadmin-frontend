# LMS Superadmin Frontend

Admin dashboard untuk mengelola multiple LMS (Learning Management System) instances sekolah.

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19.1 + TypeScript 5.9 |
| **Build Tool** | Vite 5.4 |
| **Routing** | React Router DOM 7.9 |
| **State Management** | Zustand 5.0 + TanStack React Query 5.90 |
| **Forms** | React Hook Form 7.66 + Zod 4.1 |
| **Styling** | TailwindCSS 4.1 + Radix UI |
| **HTTP Client** | Axios 1.13 |
| **Icons** | Lucide React 0.552 |
| **Charts** | Recharts 3.4 |
| **Animations** | Framer Motion 12.23 |
| **Notifications** | Sonner 2.0 |

## Project Structure

```
lms-superadmin-frontend/
├── src/
│   ├── api/                    # API services (12 files)
│   │   ├── client.ts           # Axios instance + interceptors
│   │   ├── auth.service.ts     # Authentication API
│   │   ├── instance.service.ts # Instance management
│   │   ├── course.service.ts   # Course & Quiz API
│   │   └── ...
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui components (14)
│   │   ├── layout/             # Sidebar, Navbar, MainLayout
│   │   ├── common/             # ProtectedRoute
│   │   ├── courses/            # Course components (7)
│   │   ├── quizzes/            # Quiz components (7)
│   │   ├── competence/         # KI/KD components (3)
│   │   └── ...
│   ├── hooks/                  # Custom React Query hooks (11)
│   ├── pages/                  # Page components (13)
│   ├── stores/                 # Zustand store
│   ├── types/                  # TypeScript types (14)
│   ├── config/                 # API config & endpoints
│   ├── lib/                    # Utilities
│   └── utils/                  # Helper functions
├── public/                     # Static assets
├── Dockerfile                  # Docker build config
├── nginx.conf                  # Nginx config for production
└── package.json
```

## Features

### Authentication
- Login dengan email & password
- JWT token dengan auto-refresh
- Forgot password & reset password
- User invitation system

### Dashboard
- Overview statistics (instances, courses, quizzes)
- Recent activities
- Quick actions

### Instance Management
- CRUD LMS instances (sekolah)
- SSH-based installation monitoring
- Instance health check
- Logo upload dengan image cropping

### Bank Course
- **Courses Tab:** CRUD course templates
- **Quizzes Tab:** CRUD quiz templates dengan questions
- **Competence Tab:** KI/KD management
- **Teaching Materials:** Template materi per course

### Course Assignment
- 3-step wizard untuk assign course ke instance
- Mapping: class groups, teachers, subject, semester
- Real-time status tracking

### Quiz Assignment
- Select courses from target instance
- Schedule dengan start/end date
- Background processing status

### Access Control
- Assign admin ke instance
- Fetch users dari LMS via SSH
- Create new admin

### Server Monitoring
- CPU, Memory, Disk usage
- Response time tracking
- Uptime percentage
- Historical charts

### Invitations
- Invite new operators via email
- Resend invitation
- Track invitation status

### Profile
- Update profile info
- Change password
- Upload profile photo dengan crop

### Notifications
- Real-time notification panel
- Mark as read
- Full notifications page

## Quick Start

### Prerequisites
- Node.js 20+
- npm atau yarn

### Installation

```bash
# Clone repository
git clone <repository-url>
cd lms-superadmin-frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start development server
npm run dev
```

### Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8080/api/v1

# Application
VITE_APP_NAME=LMS Super Admin
VITE_APP_VERSION=1.0.0

# Features
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_NOTIFICATIONS=true
```

## Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Build with TypeScript check
npm run build:check

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Docker Deployment

### Build Image
```bash
docker build -t lms-superadmin-frontend .
```

### Run Container
```bash
docker run -d -p 80:80 --name lms-frontend lms-superadmin-frontend
```

### Docker Compose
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

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/login` | LoginPage | User authentication |
| `/forgot-password` | ForgotPasswordPage | Request password reset |
| `/reset-password` | ResetPasswordPage | Set new password |
| `/activate-invite` | ActivateInvitePage | Accept invitation |
| `/dashboard` | DashboardPage | Main dashboard |
| `/instances` | InstancesPage | Manage LMS instances |
| `/bank-course` | BankCoursePage | Courses, Quizzes, KI/KD |
| `/courses/:id/teaching-materials` | ManageTeachingMaterialsPage | Materials per course |
| `/monitor` | MonitorPage | Server monitoring |
| `/access-control` | AccessControlPage | Instance admins |
| `/invites` | InvitesPage | User invitations |
| `/profile` | ProfilePage | User profile |
| `/notifications` | NotificationsPage | All notifications |

## API Integration

### Authentication Flow
1. Login → Store tokens di localStorage
2. Axios interceptor → Add Bearer token ke requests
3. 401 Response → Auto refresh token
4. Refresh failed → Redirect to login

### React Query Configuration
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

## UI Components

Menggunakan shadcn/ui components:
- Avatar, Badge, Button, Card
- Dialog, Input, Label, Select
- Slider, Switch, Table, Tabs
- Textarea, Tooltip

## State Management

### Zustand (auth.store.ts)
- User data
- Access/refresh tokens
- Authentication status

### React Query
- Server state caching
- Automatic refetching
- Mutation dengan cache invalidation

## Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see LICENSE file for details.
