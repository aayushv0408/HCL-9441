import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, FileCheck2, LogOut, Plus, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F3EC]">
      {/* Architectural Ticker */}
      <div className="overflow-hidden border-b-2 border-[#111111] bg-[#111111] py-1.5 text-[#D4FF38]">
        <div className="animate-ticker font-mono-tech text-[11px] font-bold uppercase tracking-widest">
          <span className="mx-6">RESHIRE // TALENT INTELLIGENCE ENGINE</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">APACHE TIKA PDF/DOCX EXTRACTION</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">HYBRID GEMINI SCORING</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">EXPLAINABLE SKILL GAPS &amp; 5 INTERVIEW QUESTIONS</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">RESHIRE // TALENT INTELLIGENCE ENGINE</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">APACHE TIKA PDF/DOCX EXTRACTION</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">HYBRID GEMINI SCORING</span>
          <span className="mx-6 text-white">•</span>
          <span className="mx-6">EXPLAINABLE SKILL GAPS &amp; 5 INTERVIEW QUESTIONS</span>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="border-b-2 border-[#111111] bg-[#FFFDF8]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border-2 border-[#111111] bg-[#D4FF38] font-display text-lg font-extrabold text-[#111111] shadow-[2px_2px_0px_#111111] transition-transform group-hover:-rotate-6">
              R.
            </div>
            <div>
              <span className="font-display text-xl font-extrabold tracking-tight text-[#111111]">
                RESHIRE
              </span>
              <span className="ml-2 hidden border border-[#111111] bg-[#EDE8DC] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase sm:inline-block">
                V2.0
              </span>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 border-2 border-[#111111] bg-[#EDE8DC] p-1">
            <NavLinkItem to="/" end icon={<Briefcase className="h-3.5 w-3.5" />} label="JOBS" />

            {user?.role === 'CANDIDATE' && (
              <NavLinkItem
                to="/candidate/applications"
                icon={<FileCheck2 className="h-3.5 w-3.5" />}
                label="APPLICATIONS"
              />
            )}

            {user?.role === 'HR' && (
              <>
                <NavLinkItem
                  to="/hr/dashboard"
                  icon={<UserCheck className="h-3.5 w-3.5" />}
                  label="HR STUDIO"
                />
                <NavLinkItem
                  to="/hr/jobs/new"
                  icon={<Plus className="h-3.5 w-3.5" />}
                  label="POST JOB"
                />
              </>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <div className="flex items-center gap-2 border-2 border-[#111111] bg-[#FFFDF8] px-3 py-1 font-mono-tech text-xs">
                  <span className="h-2 w-2 bg-[#16A34A]" />
                  <span className="font-bold text-[#111111]">{user.fullName}</span>
                  <span
                    className={`border border-[#111111] px-1.5 py-0.5 text-[10px] font-bold ${
                      user.role === 'HR' ? 'bg-[#D4FF38] text-[#111111]' : 'bg-[#111111] text-white'
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#111111] hover:bg-[#FF4D2E] hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  EXIT
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="swiss-btn bg-[#FFFDF8] px-4 py-1.5 font-mono-tech text-xs font-bold text-[#111111] hover:bg-[#EDE8DC]"
                >
                  LOGIN
                </Link>
                <Link
                  to="/register"
                  className="swiss-btn bg-[#D4FF38] px-4 py-1.5 font-mono-tech text-xs font-bold text-[#111111]"
                >
                  REGISTER →
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function NavLinkItem({
  to,
  label,
  icon,
  end = false,
}: {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}) {
  return (
    <NavLink to={to} end={end} className="relative px-3 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider">
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="navbar-swiss-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 border border-[#111111] bg-[#D4FF38]"
            />
          )}
          <span
            className={`relative z-10 flex items-center gap-1.5 ${
              isActive ? 'text-[#111111]' : 'text-neutral-600 hover:text-[#111111]'
            }`}
          >
            {icon}
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}
