import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import mockApi from '@/lib/mockApi';

// ─── State shape ──────────────────────────────────────────────────────────────
const initialState = {
  user: null,        // { id, name, email, role }
  token: null,
  isLoading: true,   // true until first rehydration check is done
  isAuthenticated: false,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function authReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'CLEAR_USER':
      return { ...initialState, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Rehydrate auth state from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userRaw = localStorage.getItem('auth_user');

    if (token && userRaw) {
      try {
        const user = JSON.parse(userRaw);
        dispatch({ type: 'SET_USER', payload: { user, token } });
      } catch {
        dispatch({ type: 'CLEAR_USER' });
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const login = useCallback(async (credentials) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { token, user } = await mockApi.login(credentials);

      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));

      dispatch({ type: 'SET_USER', payload: { user, token } });

      toast.success(`Welcome back, ${user.name}!`);

      // Role-based redirect
      if (user.role === 'principal') {
        router.push('/principal/dashboard');
      } else {
        router.push('/teacher/dashboard');
      }

      return { success: true };
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return { success: false, error: err.message || 'Login failed.' };
    }
  }, [router]);

  const logout = useCallback(async () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    dispatch({ type: 'CLEAR_USER' });
    toast.success('Logged out successfully.');
    router.push('/auth/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
