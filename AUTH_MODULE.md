# Authentication Frontend Module

Complete authentication module for Personal Assistant frontend with login, registration, guest login, premium code redemption, JWT token management, and automatic token refresh.

## Features

✅ **Multiple Login Methods**
- Email/Password Authentication
- Guest Login (temporary access)
- Premium Code Redemption
- Google Firebase Integration Ready

✅ **Token Management**
- JWT Access Token + Refresh Token
- HttpOnly Cookie + localStorage Fallback
- Automatic Token Refresh with Interceptors
- Secure Token Storage

✅ **Form Validation**
- Email validation
- Password strength requirements
- Form error handling
- Real-time validation feedback

✅ **Error Handling**
- API error parsing
- User-friendly error messages
- Network error detection
- Automatic session recovery

✅ **Protected Routes**
- Route guards for authenticated users
- Premium content protection
- Automatic redirect to login

✅ **State Management**
- Zustand for global auth state
- Context API for auth actions
- Loading states during auth operations

## Architecture

### Directory Structure

```
src/
├── contexts/
│   └── AuthContext.tsx              # Auth context provider & hook
├── store/
│   └── auth.store.ts                # Zustand auth store
├── services/
│   └── api/
│       └── client.ts                # Axios API client with interceptors
├── components/
│   └── auth/
│       ├── LoginForm.tsx            # Login form component
│       ├── RegisterForm.tsx         # Register form component
│       └── ProtectedRoute.tsx       # Protected route wrapper
├── pages/
│   ├── login.tsx                    # /login page
│   ├── register.tsx                 # /register page
│   ├── guest-login.tsx              # /guest-login page
│   ├── premium-login.tsx            # /premium-login page
│   ├── dashboard.tsx                # /dashboard (protected)
│   ├── _app.tsx                     # App with AuthProvider
│   └── _document.tsx
├── utils/
│   ├── constants.ts                 # Auth constants
│   ├── errors.ts                    # Error handling
│   └── helpers.ts                   # Utility functions
└── styles/
    └── globals.css                  # Tailwind CSS
```

## Token Flow

### 1. Authentication (Login/Register/Guest/Premium)

```
User Input → Form Validation → API Request → Store Tokens → Update Auth State
```

**Token Storage:**
```
localStorage:
  - accessToken: JWT access token
  - refreshToken: JWT refresh token (optional)

HttpOnly Cookies:
  - Automatically sent by browser if server sets them
  - Fallback to localStorage if not available
```

### 2. Request Flow with Token Refresh

```
API Request
    ↓
[Request Interceptor] → Add Authorization header
    ↓
Send Request to Backend
    ↓
Response Received
    ↓
[Response Interceptor]
    ↓
401 (Unauthorized)?
    ↓
Yes → [Token Refresh]
  ├── Get refresh token
  ├── Call /auth/refresh endpoint
  ├── Store new tokens
  ├── Retry original request
  └── Queue other failed requests
    ↓
No → Return response to component
```

### 3. Automatic Token Refresh

- Request interceptor checks token validity
- When 401 is received, automatically calls `/auth/refresh`
- New token stored in localStorage
- Original request retried with new token
- Failed requests queued during refresh

## API Integration

Backend endpoints integrated:

```
POST   /auth/register          - User registration
POST   /auth/login             - Email/password login
POST   /auth/guest-login       - Guest session creation
POST   /auth/validate-premium-code  - Validate premium code
POST   /auth/redeem-premium-code    - Redeem premium & login
GET    /auth/me                - Get current user
POST   /auth/refresh           - Refresh access token
POST   /auth/logout            - Logout (optional)
```

## Usage

### 1. Setup

Wrap your app with `AuthProvider` in `_app.tsx`:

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

### 2. Use Authentication Hook

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const {
    user,           // Current user object or null
    token,          // JWT access token or null
    isAuthenticated, // Boolean
    isLoading,      // Loading state during auth operations
    error,          // Error message if any
    
    login,          // (email, password) => Promise<void>
    register,       // (email, password) => Promise<void>
    guestLogin,     // (guestId) => Promise<void>
    validatePremiumCode,  // (code) => Promise<{valid, message}>
    redeemPremiumCode,    // (code) => Promise<void>
    logout,         // () => Promise<void>
    
    clearError,     // Clear error message
    updateUser,     // Update user object
  } = useAuth();

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {isAuthenticated && <p>Welcome, {user?.email}</p>}
    </div>
  );
}
```

### 3. Protect Routes

```tsx
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

function ProtectedPage() {
  return (
    <ProtectedRoute requirePremium={false}>
      <div>This content is only visible to authenticated users</div>
    </ProtectedRoute>
  );
}
```

### 4. Use Auth Forms

```tsx
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';

// Login page
<LoginForm />

// Register page
<RegisterForm />
```

## Authentication Pages

### /login
- Email/password login form
- Links to register and guest login
- Error handling and validation

### /register
- Email/password registration form
- Strong password requirements (uppercase + number)
- Password confirmation field
- Links to login and premium

### /guest-login
- Generate guest ID
- Temporary access without account
- Option to create account later

### /premium-login
- Enter premium code
- Validate code with backend
- Automatic redeem on valid code
- Link to account upgrade

## Error Handling

### Form Validation Errors
- Real-time validation feedback
- Field-specific error messages
- Red borders and error text

### API Errors
- Parsed with `parseAxiosError()` utility
- User-friendly messages displayed
- Automatic retry for token refresh
- Network error detection

### Error Utilities

```tsx
import { 
  parseAxiosError,
  getErrorMessage,
  isAuthError,
  isNetworkError,
  isValidationError,
} from '@/utils/errors';

try {
  await login(email, password);
} catch (error) {
  const { message, code, statusCode } = parseAxiosError(error);
  
  if (isAuthError(error)) {
    // Handle auth errors (401)
  } else if (isNetworkError(error)) {
    // Handle network errors
  } else if (isValidationError(error)) {
    // Handle validation errors (400)
  }
}
```

## Token Management

### Access Token
- Short-lived JWT (typically 15 minutes)
- Stored in localStorage
- Sent in Authorization header
- Automatically refreshed when expired

### Refresh Token
- Long-lived JWT (typically 7 days)
- Stored in localStorage
- Used to get new access token
- Cleared on logout

### Token Refresh Logic

```tsx
// Automatic in request interceptor:
if (401 response) {
  1. Check if already refreshing
  2. If yes, queue request
  3. If no, get refresh token
  4. Call /auth/refresh endpoint
  5. Get new access token
  6. Retry original request
  7. Process queued requests
}
```

## Security Considerations

✅ **Implemented**
- Tokens stored securely in localStorage (with HttpOnly cookie fallback)
- Authorization header uses Bearer token
- Automatic token refresh before expiry
- CORS enabled with credentials
- Session validation on app load
- Automatic logout on auth error

⚠️ **Additional Recommendations**
- Use HTTPS in production
- Set HttpOnly and Secure flags on cookies (server-side)
- Implement CSRF protection (server-side)
- Add rate limiting for login attempts (server-side)
- Implement MFA for premium accounts

## Common Use Cases

### Check if User is Authenticated

```tsx
const { isAuthenticated } = useAuth();

if (isAuthenticated) {
  // Show user content
}
```

### Get Current User

```tsx
const { user } = useAuth();

return <p>Welcome, {user?.email}</p>
```

### Show Loading State

```tsx
const { isLoading } = useAuth();

if (isLoading) {
  return <Spinner />
}
```

### Handle Auth Errors

```tsx
const { error, clearError } = useAuth();

useEffect(() => {
  const timer = setTimeout(clearError, 5000);
  return () => clearTimeout(timer);
}, [error, clearError]);

if (error) {
  return <ErrorAlert message={error} />
}
```

### Premium Content

```tsx
const { user } = useAuth();

if (!user?.isPremium) {
  return (
    <div>
      <p>This is a premium feature</p>
      <Link href="/premium-login">Upgrade</Link>
    </div>
  )
}

return <PremiumContent />
```

## Extending Authentication

### Add Google Login

```tsx
// Update API client
async googleLogin(idToken: string): Promise<AuthResponse> {
  return this.client.post('/auth/google', { idToken });
}

// Add to auth store and context
// Create new form component
// Update login page with button
```

### Add Two-Factor Authentication

```tsx
// Call /auth/send-2fa after password verification
// Handle 2FA code verification
// Complete login after verification
```

### Add Social Login

```tsx
// Similar to Google login
// Support Facebook, Twitter, GitHub, etc.
```

## Troubleshooting

### "Token expired" error
- Check token refresh endpoint is working
- Verify refresh token is valid
- Check CORS configuration on backend

### User logged out unexpectedly
- Check if token refresh failed
- Verify localStorage is not cleared
- Check browser console for errors

### Login button not working
- Check API endpoint URL in `.env.local`
- Verify backend is running and accessible
- Check network tab for API errors

### Forms not submitting
- Check form validation messages
- Verify email and password format
- Check browser console for errors

### Protected route not working
- Ensure route is wrapped with `ProtectedRoute`
- Check if user is authenticated
- Verify permission levels for premium content

## Testing

### Manual Testing Checklist

- [ ] Register new account
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (error handling)
- [ ] Guest login with generated ID
- [ ] Validate premium code
- [ ] Redeem premium code
- [ ] Logout from dashboard
- [ ] Refresh page while logged in (session persists)
- [ ] Access protected route without login (redirects to login)
- [ ] Clear localStorage and refresh (logged out)
- [ ] Network offline error handling
- [ ] Invalid API response handling

## Environment Variables

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Environment Variables for Backend

Ensure backend has:
```env
JWT_SECRET=your_secret_key
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:3000
```

## Next Steps

1. Get the backend running on `http://localhost:3001`
2. Update `NEXT_PUBLIC_API_URL` in `.env.local`
3. Run frontend: `npm run dev`
4. Visit `http://localhost:3000`
5. Test all authentication flows

## Support

For issues or questions:
1. Check error messages in browser console
2. Check network requests in DevTools
3. Verify backend API is responding
4. Review authentication endpoints
