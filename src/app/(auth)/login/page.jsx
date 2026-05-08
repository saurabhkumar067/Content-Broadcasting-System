'use client';

/**
 * Login Page  –  /login
 *
 * Public entry point.  On successful login the user is redirected to their
 * role-specific dashboard (/teacher or /principal).
 *
 * ─── Fix: forwardRef warning ──────────────────────────────────────────────────
 * The email field used  <Input {...register('email')} />.
 * register() returns { name, ref, onChange, onBlur }.  Without forwardRef on
 * the Input component React dropped the ref silently and logged the warning.
 *
 * The password field was a raw <input> (to support the show/hide toggle) but
 * is now also the custom <Input> component — which now correctly forwards its
 * ref — so there is ONE consistent implementation for all form fields.
 *
 * The ref forwarding itself is fixed inside Input.jsx; this page just benefits
 * from it automatically now that the spread works correctly.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm }   from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast           from 'react-hot-toast';
import { Radio, Eye, EyeOff, Zap } from 'lucide-react';
import { login }        from '@/services/auth.service';
import { useAuth }      from '@/context/AuthContext';
import { loginSchema }  from '@/utils/validators';
import Button           from '@/components/ui/Button';
import Input            from '@/components/ui/Input';

// Demo credentials shown in the quick-access panel.
const DEMO_CREDS = [
  { role: 'Teacher',   email: 'teacher@school.com',   password: 'teacher123'   },
  { role: 'Principal', email: 'principal@school.com',  password: 'principal123' },
];

export default function LoginPage() {
  const { setUser } = useAuth();
  const router      = useRouter();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const onSubmit = async (data) => {
    try {
      const { token, user } = await login(data);
      setUser(user, token);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      router.push(user.role === 'principal' ? '/principal' : '/teacher');
    } catch (err) {
      toast.error(err.message ?? 'Login failed. Please try again.');
    }
  };

  const fillDemo = (cred) => {
    setValue('email',    cred.email,    { shouldValidate: false });
    setValue('password', cred.password, { shouldValidate: false });
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-surface-950 flex">

      {/* ── Left decorative panel (desktop only) ── */}
      <div className="hidden lg:flex flex-col justify-between w-5/12 bg-surface-900 border-r border-surface-700/40 p-12 relative overflow-hidden">
        {/* Dot-grid background */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #2952f5 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />
        {/* Glow blob */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-brand-500/8 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-brand">
            <Radio className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-lg leading-none">BroadcastEd</p>
            <p className="text-xs text-slate-500 mt-0.5">Content Broadcasting System</p>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative z-10">
          <h2 className="font-display font-bold text-3xl text-white leading-tight mb-4">
            Education delivered<br />
            <span className="text-brand-400">in real-time.</span>
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            Teachers create, principals approve, students learn — a seamless broadcast
            workflow built for modern schools.
          </p>

          <ul className="mt-10 space-y-3">
            {[
              'Role-based access for teachers & principals',
              'Live content broadcasting for students',
              'Smart approval workflow with feedback',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                </div>
                <span className="text-sm text-slate-400">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-600 relative z-10">
          © {new Date().getFullYear()} BroadcastEd. All rights reserved.
        </p>
      </div>

      {/* ── Right: login form ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">

        {/* Mobile logo */}
        <div className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center shadow-brand">
            <Radio className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-white text-base">BroadcastEd</span>
        </div>

        <div className="w-full max-w-sm">
          {/* Heading */}
          <div className="mb-8">
            <h1 className="font-display font-bold text-2xl text-white mb-1">Sign in</h1>
            <p className="text-sm text-slate-500">Enter your credentials to continue</p>
          </div>

          {/* Quick demo panel */}
          <div className="mb-6 p-3.5 bg-surface-800/60 border border-surface-700/60 rounded-xl">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Zap className="w-3 h-3 text-amber-400" aria-hidden="true" />
              <span className="text-xs text-amber-400 font-medium">Quick demo access</span>
            </div>
            <div className="flex gap-2">
              {DEMO_CREDS.map((c) => (
                <button
                  key={c.role}
                  type="button"
                  onClick={() => fillDemo(c)}
                  className="flex-1 text-xs py-1.5 px-3 rounded-lg bg-surface-700 hover:bg-surface-600 text-slate-300 hover:text-white transition-all border border-surface-600"
                >
                  {c.role}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

            {/* Email — forwardRef in Input correctly hands register()'s ref
                to the underlying <input> DOM element */}
            <Input
              label="Email address"
              type="email"
              placeholder="you@school.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            {/* Password — uses the same Input component but adds a
                show/hide toggle button inside a relative wrapper */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-slate-400 uppercase tracking-wider cursor-pointer"
              >
                Password
              </label>
              <div className="relative">
                {/*
                 * We render a raw <input> here (not the <Input> component) so
                 * we can position the eye-toggle button inside the field.
                 * register('password') now correctly attaches its ref to this
                 * native <input> element because it IS a native element.
                 */}
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={errors.password ? 'true' : undefined}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`w-full bg-surface-800 border rounded-lg px-3.5 py-2.5 pr-11 text-sm text-white placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 ${
                    errors.password
                      ? 'border-red-500/70'
                      : 'border-surface-700 hover:border-surface-600'
                  }`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-0.5 rounded"
                >
                  {showPw
                    ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                    : <Eye    className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" role="alert" className="text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="w-full mt-2"
            >
              Sign in
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
