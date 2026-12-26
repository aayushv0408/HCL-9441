import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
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
        <div className="border-b-2 border-[#111111] bg-[#111111] px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
          ACCESS PORTAL // JWT AUTH
        </div>

        <div className="p-6 sm:p-7">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
              <BlurText text="SIGN IN" />
            </h1>
            <p className="mt-1 text-xs font-medium text-neutral-600">
              Enter your credentials for HR Studio or Candidate Portal
            </p>
          </div>

          {error && (
            <div className="mb-4 border-2 border-[#111111] bg-[#FFE4DF] px-4 py-2.5 font-mono-tech text-xs font-bold text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="login-email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="swiss-btn inline-flex w-full items-center justify-center gap-2 bg-[#D4FF38] px-4 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#111111] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'VERIFYING...' : 'SIGN IN'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center font-mono-tech text-xs text-neutral-600">
            NEW TO RESHIRE?{' '}
            <Link to="/register" className="font-bold text-[#111111] underline decoration-2 decoration-[#FF4D2E]">
              CREATE ACCOUNT
            </Link>
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
}
