import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, BarChart3, Clock } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { validateLoginForm } from '../utils/validators';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome back, ${user.name}!`, 'Signed In');
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
      if (err.fieldErrors) setErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-12">
      {/* Left Brand Showcase Panel */}
      <div className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6 xl:p-14">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative z-10">
          <BrandLogo size="lg" dark subtitle="Intelligent Task Management" />
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Built for focus, clarity, and daily execution
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white xl:text-4xl">
            Turn daily chaos into structured, measurable progress.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Organize tasks across categories, prioritize what matters most, monitor real-time
            completion analytics, and never miss an important deadline.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <BarChart3 className="h-5 w-5 text-indigo-400" />
              <p className="mt-2 text-xs font-semibold text-white">Live Analytics</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Track progress & completion</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <Clock className="h-5 w-5 text-amber-400" />
              <p className="mt-2 text-xs font-semibold text-white">Smart Deadlines</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Overdue & due-soon alerts</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-xs font-semibold text-white">Private & Secure</p>
              <p className="mt-0.5 text-[11px] text-slate-400">JWT & bcrypt protection</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          TaskFlow Workspace · Real-time MongoDB Persistence
        </p>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-7 xl:col-span-6">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-4 lg:hidden">
              <BrandLogo size="lg" subtitle="Intelligent Task Management" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to access your personal task dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  {serverError}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border py-2.5 pr-10 pl-10 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
              </div>

              <Button type="submit" size="lg" loading={submitting} className="w-full">
                Sign In to Workspace
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
                Create one free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
