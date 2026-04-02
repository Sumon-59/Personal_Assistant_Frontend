import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

export function useAuth() {
  const auth = useAuthStore();

  useEffect(() => {
    auth.initializeAuth();
  }, [auth]);

  return auth;
}
