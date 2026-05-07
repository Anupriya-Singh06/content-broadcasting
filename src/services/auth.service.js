import httpClient from '@/lib/httpClient';

/**
 * Authentication service.
 * All auth-related API calls live here — never call directly from components.
 */
const authService = {
  /**
   * Log in with email + password.
   * Returns { token, user: { id, name, email, role } }
   */
  login: async (credentials) => {
    const { data } = await httpClient.post('/auth/login', credentials);
    return data;
  },

  /**
   * Log out — invalidate server-side session if endpoint exists.
   */
  logout: async () => {
    try {
      await httpClient.post('/auth/logout');
    } catch {
      // Even if server call fails, local state will be cleared by caller
    }
  },

  /**
   * Fetch current user profile (used on page refresh to rehydrate auth state).
   */
  getProfile: async () => {
    const { data } = await httpClient.get('/auth/me');
    return data;
  },
};

export default authService;
