import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

/**
 * withAuth(Component, allowedRoles)
 *
 * Wraps a page component and redirects unauthenticated or unauthorized users.
 * Shows a loading screen while auth state is being resolved.
 */
export default function withAuth(Component, allowedRoles = []) {
  function ProtectedPage(props) {
    const { user, isLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (isLoading) return;

      if (!isAuthenticated) {
        router.replace('/auth/login');
        return;
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        // Redirect to the user's own dashboard
        const fallback = user?.role === 'principal' ? '/principal/dashboard' : '/teacher/dashboard';
        router.replace(fallback);
      }
    }, [isLoading, isAuthenticated, user, router]);

    if (isLoading) {
      return (
        <div className="min-h-screen bg-ink-50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-ink-900 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-ink-400 font-medium">Loading…</p>
          </div>
        </div>
      );
    }

    if (!isAuthenticated) return null;
    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) return null;

    return <Component {...props} />;
  }

  ProtectedPage.displayName = `withAuth(${Component.displayName || Component.name})`;
  return ProtectedPage;
}
