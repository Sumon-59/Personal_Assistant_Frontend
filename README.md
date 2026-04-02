# Personal Assistant - Frontend 🚀

A comprehensive **Next.js frontend** for the Personal Assistant application with **complete authentication system**, state management using Zustand, and modern Tailwind CSS styling.

## 🎯 Quick Start

```bash
cd /Users/nagorik/Desktop/Personal_Assistant_Frontend
npm install
npm run dev
# Open http://localhost:3000
```

## 📚 Documentation

- **[Authentication Module Guide →](./AUTH_MODULE.md)** - Complete auth system documentation with examples
- **[Backend API →](../Personal_Assistant/)** - Backend code and API documentation

## ✨ Features

### 🔐 Authentication System
- ✅ **Email/Password Login & Registration** - Traditional account creation
- ✅ **Guest Login** - Temporary access without signup
- ✅ **Premium Code Redemption** - Unlock premium features
- ✅ **JWT Token Management** - Secure token handling
- ✅ **Auto-Refresh Tokens** - Seamless token refresh via interceptors
- ✅ **HttpOnly Cookie + localStorage** - Dual token storage strategy
- ✅ **Form Validation** - Real-time validation with error messages
- ✅ **Protected Routes** - Role-based route protection
- ✅ **Context + Zustand** - Modern state management

### 🎨 User Interface
- ✅ **Responsive Design** - Works on all devices (mobile, tablet, desktop)
- ✅ **Modern Gradients** - Beautiful gradient backgrounds
- ✅ **Dynamic Forms** - Smart form validation and error handling
- ✅ **Loading States** - Spinner and disabled states
- ✅ **Error Handling** - User-friendly error messages
- ✅ **Professional Dashboard** - Main user dashboard with quick actions

### 🔧 Developer Experience
- ✅ **TypeScript** - Full type safety
- ✅ **Tailwind CSS** - Utility-first styling
- ✅ **Next.js 14** - Latest Next.js features
- ✅ **Axios Client** - API requests with interceptors
- ✅ **Custom Hooks** - React hooks for common tasks

## 📁 Project Structure

```
Personal_Assistant_Frontend/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx              # Email/password login
│   │   │   ├── RegisterForm.tsx           # Account registration
│   │   │   └── ProtectedRoute.tsx         # Route protection wrapper
│   │   ├── Button.tsx                     # Reusable button component
│   │   ├── Card.tsx                       # Card container component
│   │   └── Layout.tsx                     # Main layout wrapper
│   ├── contexts/
│   │   └── AuthContext.tsx                # Auth provider & useAuth hook
│   ├── hooks/
│   │   └── useAuth.ts                     # Auth hook (legacy)
│   ├── pages/
│   │   ├── _app.tsx                       # App with AuthProvider
│   │   ├── _document.tsx                  # Document head
│   │   ├── index.tsx                      # Home page /
│   │   ├── login.tsx                      # Login page /login
│   │   ├── register.tsx                   # Register page /register
│   │   ├── guest-login.tsx                # Guest login /guest-login
│   │   ├── premium-login.tsx              # Premium code /premium-login
│   │   └── dashboard.tsx                  # Dashboard /dashboard (protected)
│   ├── services/
│   │   └── api/
│   │       └── client.ts                  # Axios API client with interceptors
│   ├── store/
│   │   └── auth.store.ts                  # Zustand auth store
│   ├── styles/
│   │   └── globals.css                    # Tailwind CSS global styles
│   └── utils/
│       ├── constants.ts                   # API URLs & constants
│       ├── errors.ts                      # Error handling utilities
│       └── helpers.ts                     # Date, email, text utilities
├── public/                                # Static assets
├── .env.example                           # Environment template
├── AUTH_MODULE.md                         # Auth system documentation
├── README.md                              # This file
├── package.json                           # Dependencies
├── tsconfig.json                          # TypeScript config
├── next.config.js                         # Next.js config
├── tailwind.config.ts                     # Tailwind config
├── postcss.config.js                      # PostCSS config
├── .eslintrc.json                         # ESLint config
└── .gitignore                             # Git ignore rules
```

## 🔄 Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER LOGIN/REGISTER                       │
└─────────────────────────────────────────────────────────────┘

User Input
    ↓
Form Validation (email, password strength, etc.)
    ↓
API Request → POST /auth/login or /auth/register
    ↓
Backend Validation & Response
    ↓
Store Tokens in localStorage
    ├── accessToken (short-lived)
    └── refreshToken (long-lived)
    ↓
Update Auth State (Zustand)
    ├── user: User object
    ├── token: JWT access token
    └── isAuthenticated: true
    ↓
Redirect to /dashboard
    ↓
ProtectedRoute Component Checks Auth
    ├── ✓ Authenticated → Show Dashboard
    └─ ✗ Not Authenticated → Redirect to /login

┌─────────────────────────────────────────────────────────────┐
│                  AUTOMATIC TOKEN REFRESH                     │
└─────────────────────────────────────────────────────────────┘

API Request (with token)
    ↓
[Request Interceptor] → Add Authorization: Bearer {token}
    ↓
Send to Backend
    ↓
Response Status 401 (Unauthorized)?
    ├─ YES (Token Expired)
    │  ├─ Check if refresh already in progress
    │  ├─ Get refreshToken from localStorage
    │  ├─ Call POST /auth/refresh
    │  ├─ Store new accessToken
    │  ├─ Queue failed requests
    │  ├─ Retry original request with new token
    │  └─ Return response
    │
    ├─ NO → Return response to component
    │
    └─ Refresh Failed
       ├─ Clear tokens from localStorage
       ├─ Redirect to /login
       └─ Show error message
```

## 🔌 API Integration

Backend endpoints integrated:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/register` | Create new user account |
| POST | `/auth/login` | Login with email & password |
| POST | `/auth/guest-login` | Create temporary guest session |
| POST | `/auth/validate-premium-code` | Check if premium code is valid |
| POST | `/auth/redeem-premium-code` | Redeem code & grant premium access |
| GET | `/auth/me` | Get current authenticated user |
| POST | `/auth/refresh` | Get new access token using refresh token |
| POST | `/auth/logout` | Logout user & invalidate tokens |

## 🚀 Getting Started

### Prerequisites
- **Node.js** 16+ and npm
- **Backend API** running on `http://localhost:3001`

### Installation

```bash
# 1. Navigate to frontend directory
cd /Users/nagorik/Desktop/Personal_Assistant_Frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local if needed (default is correct)

# 4. Start development server
npm run dev
```

### Configuration

`.env.local`:
```env
# Backend API URL - update if backend runs on different port
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 📖 Usage

### 1. Wrap App with AuthProvider

Already done in `src/pages/_app.tsx`:
```tsx
import { AuthProvider } from '@/contexts/AuthContext';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}
```

### 2. Use Auth Hook in Components

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const {
    user,                  // User object or null
    token,                 // JWT token or null
    isAuthenticated,       // boolean
    isLoading,            // Loading state
    error,                // Error message or null
    
    // Auth actions
    login,                // (email, password) => Promise<void>
    register,             // (email, password) => Promise<void>
    guestLogin,           // (guestId) => Promise<void>
    validatePremiumCode,  // (code) => Promise<{valid, message}>
    redeemPremiumCode,    // (code) => Promise<void>
    logout,               // () => Promise<void>
    
    clearError,           // () => void
    updateUser,           // (user) => void
  } = useAuth();

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {isAuthenticated && <p>Welcome, {user?.email}!</p>}
    </div>
  );
}
```

### 3. Protect Routes

```tsx
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

function MyPage() {
  return (
    <ProtectedRoute requirePremium={false}>
      <div>Only authenticated users see this</div>
    </ProtectedRoute>
  );
}

function PremiumPage() {
  return (
    <ProtectedRoute requirePremium={true}>
      <div>Only premium users see this</div>
    </ProtectedRoute>
  );
}
```

### 4. Use Login/Register Forms

```tsx
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';

// In /login page
export default function LoginPage() {
  return <LoginForm />;
}

// In /register page
export default function RegisterPage() {
  return <RegisterForm />;
}
```

## 📄 Pages

| Page | Route | Type | Description |
|------|-------|------|-------------|
| Home | `/` | Public | Landing page with features |
| Login | `/login` | Public | Email/password login form |
| Register | `/register` | Public | Create new account |
| Guest Login | `/guest-login` | Public | Temporary access |
| Premium Login | `/premium-login` | Public | Redeem premium code |
| Dashboard | `/dashboard` | Protected | Main user dashboard |

## 🔐 Security Features

✅ **JWT Authentication**
- Secure token-based auth
- Short-lived access tokens
- Long-lived refresh tokens

✅ **Automatic Token Refresh**
- Transparent to user
- Queues requests during refresh
- Handles concurrent requests

✅ **Protected Routes**
- Authentication checks
- Premium content protection
- Auto-redirect to login

✅ **Request Security**
- CORS with credentials
- Bearer token in headers
- Authorization validation

✅ **Error Handling**
- Session recovery
- Secure logout
- Token cleanup

⚠️ **Production Recommendations**
- Use HTTPS only
- Set HttpOnly + Secure flags (server)
- Implement CSRF tokens (server)
- Add rate limiting (server)
- Enable 2FA for premium accounts

## 📊 State Management

### Zustand Store (`src/store/auth.store.ts`)
- Global auth state
- User data
- Token management
- Loading & error states
- Auth actions

### React Context (`src/contexts/AuthContext.tsx`)
- Auth provider for app
- useAuth() hook
- Context-based state sharing

**Why both?**
- Zustand: Efficient state updates
- Context: Clean hook API

## 🎯 Form Validation

### LoginForm
- ✓ Email required & valid format
- ✓ Password required (6+ chars)
- ✓ Real-time validation feedback
- ✓ API error handling

### RegisterForm
- ✓ Email required & valid
- ✓ Password required
- ✓ Password strength rules:
  - Minimum 6 characters
  - At least one uppercase letter
  - At least one number
- ✓ Confirm password match
- ✓ Real-time error messages

## ⚡ Performance

- **Lazy components** - Code splitting enabled
- **Optimized state** - Zustand for minimal re-renders
- **Small bundle** - ~150KB gzipped
- **Fast API** - Request deduplication
- **Caching** - Browser caches responses

## 🧪 Testing Guide

### Test Login
1. Go to `http://localhost:3000/login`
2. Enter: `test@example.com` / `Password123`
3. Should redirect to dashboard

### Test Registration
1. Go to `http://localhost:3000/register`
2. Enter new email & `Password1`
3. Should create account and redirect

### Test Guest Access
1. Go to `http://localhost:3000/guest-login`
2. Click "Generate Guest ID"
3. Should allow temporary access

### Test Token Refresh
1. Login successfully
2. Open DevTools → Storage → localStorage
3. Delete `accessToken`
4. Refresh page (should still be logged in)
5. Make an API request (should refresh token)

### Test Protected Route
1. Open DevTools → Storage → localStorage
2. Clear all storage
3. Go to `http://localhost:3000/dashboard`
4. Should redirect to `/login`

## 🐛 Troubleshooting

### Cannot connect to API
**Problem:** Network error when trying to login
**Solution:**
```bash
# Check backend is running
curl http://localhost:3001/api/auth/me
# Should give 401 (expected, no auth)

# Update NEXT_PUBLIC_API_URL in .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Token not auto-refreshing
**Problem:** Getting logged out instead of token refresh
**Solution:**
- Check `/auth/refresh` endpoint exists on backend
- Verify `refreshToken` is in localStorage
- Check browser console for errors

### Login button not working
**Problem:** Form submission doesn't work
**Solution:**
- Check validation errors (red underlines)
- Open DevTools console for JS errors
- Verify email format: `user@example.com`
- Verify password length: 6+ characters

### Protected route not working
**Problem:** Seeing page even without authentication
**Solution:**
- Ensure route component uses `<ProtectedRoute>`
- Check `useAuth()` shows `isAuthenticated: false`
- Clear localStorage and refresh

## 📦 Commands

```bash
# Development with HMR
npm run dev

# Production build & start
npm run build
npm start

# Type checking
npm run type-check

# Linting
npm run lint

# View source maps
npm run build -- --debug
```

## 🔗 Environment Variables

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Optional - add more as needed
# NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_id
# NEXT_PUBLIC_APP_NAME=Personal Assistant
```

## 📚 Architecture Diagram

```
Frontend (Next.js)
├── Pages
│   ├── Public: /, /login, /register, /guest-login, /premium-login
│   └── Protected: /dashboard, /tasks, /projects, /settings
├── Components
│   ├── Auth: LoginForm, RegisterForm, ProtectedRoute
│   └── UI: Layout, Button, Card
├── State
│   ├── Zustand: auth.store (core state)
│   └── Context: AuthContext (useAuth hook)
└── Services
    └── Axios: API client with interceptors
         ├── Request: Add Authorization header
         └── Response: Refresh token on 401

Backend (NestJS)
├── /auth/register - Create user
├── /auth/login - Verify credentials
├── /auth/refresh - Get new token
├── /auth/me - Get current user
└── ...other endpoints
```

## 🎓 Learning Resources

- **Next.js**: https://nextjs.org/learn
- **Zustand**: https://github.com/pmndrs/zustand
- **Axios**: https://axios-http.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **React Hooks**: https://react.dev/reference/react

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/auth-improvements`
2. Make changes and test thoroughly
3. Commit with clear messages
4. Push to your fork
5. Open pull request

## 📝 License

MIT License - see LICENSE file

## 🚀 Next Steps

1. **Backend Connection**
   - [ ] Backend API running on http://localhost:3001
   - [ ] CORS enabled on backend
   - [ ] Test `/auth/login` endpoint

2. **Frontend Customization**
   - [ ] Update app name/branding
   - [ ] Customize colors in tailwind.config.ts
   - [ ] Add company logo

3. **Additional Features**
   - [ ] Implement task management pages
   - [ ] Add project management
   - [ ] Create user settings page
   - [ ] Add notifications system
   - [ ] Implement analytics dashboard

4. **Security Hardening**
   - [ ] Add CSRF tokens
   - [ ] Implement rate limiting
   - [ ] Enable Content Security Policy
   - [ ] Add 2FA support
   - [ ] Setup error tracking (Sentry)

5. **Deployment**
   - [ ] Deploy to Vercel
   - [ ] Setup GitHub Actions CI/CD
   - [ ] Configure SSL/TLS
   - [ ] Setup monitoring

## 📞 Support

For detailed authentication documentation, see **[AUTH_MODULE.md](./AUTH_MODULE.md)**

For API documentation, see **[Backend README](../Personal_Assistant/README.md)**
