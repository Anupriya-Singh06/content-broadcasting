import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Tv, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/Form';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_CREDENTIALS = [
  { label: 'Teacher', email: 'teacher@demo.com', role: 'teacher' },
  { label: 'Principal', email: 'principal@demo.com', role: 'principal' },
];

export default function LoginPage() {
  const { login, isAuthenticated, user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(user?.role === 'principal' ? '/principal/dashboard' : '/teacher/dashboard');
    }
  }, [isAuthenticated, authLoading, user, router]);

  const onSubmit = async (data) => {
    setServerError('');
    const result = await login(data);
    if (!result.success) {
      setServerError(result.error || 'Login failed. Please try again.');
    }
  };

  const fillDemo = (email) => {
    setValue('email', email);
    setValue('password', 'password');
    setServerError('');
  };

  return (
    <>
      <Head>
        <title>Sign In · EduBroadcast</title>
      </Head>

      <div className="min-h-screen bg-ink-50 flex font-body">
        {/* Left panel */}
        <div className="hidden lg:flex w-1/2 bg-ink-900 flex-col justify-between p-12 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5" />
            <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-white/[0.03]" />
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Tv size={20} className="text-ink-900" />
            </div>
            <span className="font-display font-bold text-white text-xl tracking-tight">
              EduBroadcast
            </span>
          </div>

          <div className="relative z-10">
            <blockquote className="text-white/80 text-lg leading-relaxed mb-6 font-display">
              "Bringing classroom content to life — broadcast, approve, and learn in real time."
            </blockquote>
            <div className="flex flex-col gap-4">
              {[
                'Teachers upload & schedule subject content',
                'Principals review and approve in one click',
                'Students watch live broadcasts anywhere',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-white/60 text-sm">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {i + 1}
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-xs relative z-10">
            © {new Date().getFullYear()} EduBroadcast. Built for modern classrooms.
          </p>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="flex items-center gap-2.5 mb-8 lg:hidden">
              <div className="w-9 h-9 bg-ink-900 rounded-xl flex items-center justify-center">
                <Tv size={17} className="text-white" />
              </div>
              <span className="font-display font-bold text-ink-900 text-lg">EduBroadcast</span>
            </div>

            <h1 className="font-display text-3xl font-bold text-ink-900 mb-1">Welcome back</h1>
            <p className="text-ink-400 text-sm mb-8">Sign in to your account to continue.</p>

            {/* Demo credentials */}
            <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 mb-6">
              <p className="text-xs font-semibold text-sky-700 mb-2.5 uppercase tracking-wide">
                Demo accounts
              </p>
              <div className="flex gap-2">
                {DEMO_CREDENTIALS.map(({ label, email, role }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => fillDemo(email)}
                    className="flex-1 text-xs font-medium px-3 py-2 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-100 transition-colors"
                  >
                    {label} Demo
                  </button>
                ))}
              </div>
              <p className="text-xs text-sky-500 mt-2">Password: <code className="font-mono">password</code></p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormField label="Email address" error={errors.email?.message} required>
                <Input
                  type="email"
                  placeholder="you@school.edu"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </FormField>

              <FormField label="Password" error={errors.password?.message} required>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    error={errors.password?.message}
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </FormField>

              {serverError && (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 rounded-lg px-4 py-3">
                  <AlertCircle size={15} className="text-rose-500 shrink-0" />
                  <p className="text-sm text-rose-700">{serverError}</p>
                </div>
              )}

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full mt-2"
                size="lg"
              >
                Sign in
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
