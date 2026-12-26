import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, FileCheck2, LogOut, PlusCircle, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ShinyText } from './motion/ShinyText';
import { AnimatedSparkIcon } from './ui21/AnimatedIcons';
import { GlowButton } from './ui21/GlowButton';
import { LiquidMetalButton } from './ui21/LiquidMetalButton';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleHeaderMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleHeaderMove}
      onMouseLeave={() => setPointer((p) => ({ ...p, active: false }))}
      className="sticky top-0 z-40 overflow-hidden border-b border-white/10 bg-[#06070B]/75 backdrop-blur-2xl"
    >
      {/* Interactive cursor spotlight across header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointer.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${pointer.x}px ${pointer.y}px, rgba(56, 189, 248, 0.12), rgba(139, 92, 246, 0.05) 45%, transparent 75%)`,
        }}
      />

      {/* Animated temporal scan beam along bottom border */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] overflow-hidden">
        <motion.div
          className="h-full w-48 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80"
          animate={{ x: ['-12rem', '100vw'] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
        {/* Animated Orbital Brand Mark */}
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
        >
          <motion.div
            whileHover={{ scale: 1.08, rotate: 6 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 via-indigo-500/25 to-violet-600/35 text-cyan-200 shadow-[0_0_24px_rgba(56,189,248,0.35)]"
          >
            {/* Spinning orbital aura */}
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -inset-[2px] rounded-xl opacity-60"
              style={{
                background: 'conic-gradient(from 0deg, transparent 0deg, rgba(34,211,238,0.7) 70deg, transparent 140deg)',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
                padding: '1.5px',
              }}
            />
            <AnimatedSparkIcon className="h-5 w-5 transition-transform duration-300 group-active:scale-110" />
          </motion.div>

          <div className="flex items-center gap-2.5">
            <span className="font-display text-lg font-bold tracking-tight text-white transition-colors group-hover:text-cyan-200">
              Reshire
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-white/[0.04] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider">
              <span className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <motion.span
                    key={i}
                    className="w-[2px] rounded-full bg-cyan-400"
                    animate={{ height: ['35%', '100%', '45%'] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay, ease: 'easeInOut' }}
                  />
                ))}
              </span>
              <ShinyText>AI Studio</ShinyText>
            </span>
          </div>
        </Link>

        {/* Kinetic Gliding Pill Navigation */}
        <nav
          onMouseLeave={() => setHoveredPath(null)}
          className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-zinc-950/80 p-1 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
        >
          <NavLinkItem
            to="/"
            end
            icon={<Briefcase className="h-3.5 w-3.5" />}
            label="Browse Jobs"
            hoverAnim="tilt"
            hoveredPath={hoveredPath}
            onHover={setHoveredPath}
          />

          {user?.role === 'CANDIDATE' && (
            <NavLinkItem
              to="/candidate/applications"
              icon={<FileCheck2 className="h-3.5 w-3.5" />}
              label="My Applications"
              hoverAnim="bounce"
              hoveredPath={hoveredPath}
              onHover={setHoveredPath}
            />
          )}

          {user?.role === 'HR' && (
            <>
              <NavLinkItem
                to="/hr/dashboard"
                icon={<UserCheck className="h-3.5 w-3.5" />}
                label="HR Studio"
                hoverAnim="bounce"
                hoveredPath={hoveredPath}
                onHover={setHoveredPath}
              />
              <NavLinkItem
                to="/hr/jobs/new"
                icon={<PlusCircle className="h-3.5 w-3.5" />}
                label="Post Job"
                hoverAnim="spin"
                hoveredPath={hoveredPath}
                onHover={setHoveredPath}
              />
            </>
          )}
        </nav>

        {/* Right Telemetry & Actions */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <motion.div
                whileHover={{ y: -1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-zinc-900/85 px-3 py-1.5 text-xs shadow-[0_0_20px_rgba(0,0,0,0.4)]"
              >
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                </span>
                <span className="font-semibold text-zinc-100">{user.fullName}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                    user.role === 'HR'
                      ? 'border border-violet-400/35 bg-violet-500/20 text-violet-200'
                      : 'border border-emerald-400/35 bg-emerald-500/20 text-emerald-200'
                  }`}
                >
                  {user.role}
                </span>
              </motion.div>

              <GlowButton
                variant="rose"
                onClick={handleLogout}
                className="group !rounded-full !px-3.5 !py-1.5"
              >
                <LogOut className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                <span>Logout</span>
              </GlowButton>
            </>
          ) : (
            <>
              <GlowButton variant="cyan" onClick={() => navigate('/login')} className="!rounded-full">
                Login
              </GlowButton>
              <LiquidMetalButton label="Get Started" onClick={() => navigate('/register')} />
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}

function NavLinkItem({
  to,
  label,
  icon,
  hoverAnim,
  hoveredPath,
  onHover,
  end = false,
}: {
  to: string;
  label: string;
  icon: React.ReactNode;
  hoverAnim: 'tilt' | 'bounce' | 'spin';
  hoveredPath: string | null;
  onHover: (path: string | null) => void;
  end?: boolean;
}) {
  const isHovered = hoveredPath === to;

  const iconMotion =
    hoverAnim === 'spin'
      ? { rotate: isHovered ? 90 : 0 }
      : hoverAnim === 'tilt'
      ? { rotate: isHovered ? -10 : 0, scale: isHovered ? 1.12 : 1 }
      : { y: isHovered ? -1.5 : 0, scale: isHovered ? 1.12 : 1 };

  return (
    <NavLink
      to={to}
      end={end}
      onMouseEnter={() => onHover(to)}
      className="relative rounded-full px-3.5 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
    >
      {({ isActive }) => (
        <>
          {isHovered && !isActive && (
            <motion.span
              layoutId="navbar-hover-pill"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute inset-0 rounded-full bg-white/[0.08]"
            />
          )}
          {isActive && (
            <motion.span
              layoutId="navbar-glow-pill"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="absolute inset-0 rounded-full border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-violet-500/20 shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)]"
            />
          )}
          <span
            className={`relative z-10 flex items-center gap-1.5 transition-colors ${
              isActive ? 'text-cyan-200' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <motion.span
              animate={iconMotion}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="inline-flex items-center"
            >
              {icon}
            </motion.span>
            <span>{label}</span>
            {isActive && (
              <motion.span
                layoutId="navbar-active-dot"
                className="ml-0.5 h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_6px_#22d3ee]"
              />
            )}
          </span>
        </>
      )}
    </NavLink>
  );
}
