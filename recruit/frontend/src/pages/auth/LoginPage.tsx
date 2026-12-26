import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { AnimatedSparkIcon } from '../../components/ui21/AnimatedIcons';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const profile = await login({ email, password });
      navigate(profile.role === 'HR' ? '/hr/dashboard' : '/');
    } catch (err) {
      setError(extractErrorMessage(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-6 py-3">
          <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <AnimatedSparkIcon className="h-3.5 w-3.5 text-cyan-400" />
            ACCESS PORTAL // JWT AUTH
          </span>
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              <BlurText text="SIGN IN" />
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              Enter your credentials for HR Studio or Candidate Portal
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 font-mono-tech text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="login-email"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                />
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="login-password"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                />
              </div>
            </div>

            <div className="pt-2">
              <LiquidMetalButton
                type="submit"
                disabled={submitting}
                label={submitting ? 'Verifying Session...' : 'Sign In'}
                icon={<ArrowRight className="h-4 w-4" />}
                className="w-full"
              />
            </div>
          </form>

          <p className="mt-6 text-center font-mono-tech text-xs text-zinc-400">
            NEW TO RESHIRE?{' '}
            <Link to="/register" className="font-semibold text-cyan-300 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-200">
              CREATE ACCOUNT
            </Link>
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
}
