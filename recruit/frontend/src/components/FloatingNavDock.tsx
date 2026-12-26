import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Briefcase,
  FileCheck2,
  LayoutDashboard,
  LogIn,
  LogOut,
  PlusCircle,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MagneticDock, type DockItem } from './ui21/MagneticDock';

export function FloatingNavDock() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const items = useMemo<DockItem[]>(() => {
    const list: DockItem[] = [
      {
        id: 'jobs',
        label: 'Browse Jobs',
        description: 'Explore open job postings & apply with AI resume matching',
        badge: 'Public',
        icon: <Briefcase className="h-5 w-5" />,
        tint: ['#38bdf8', '#6366f1'],
        active: pathname === '/',
      },
    ];

    if (user?.role === 'CANDIDATE') {
      list.push({
        id: 'applications',
        label: 'My Applications',
        description: 'Track hiring status, AI match score & skill improvement tips',
        badge: 'Track',
        icon: <FileCheck2 className="h-5 w-5" />,
        tint: ['#34d399', '#06b6d4'],
        active: pathname === '/candidate/applications',
      });
    }

    if (user?.role === 'HR') {
      list.push(
        {
          id: 'hr-studio',
          label: 'HR Studio',
          description: 'Manage postings, close intake, run Gemini AI & shortlist',
          badge: 'Command',
          icon: <LayoutDashboard className="h-5 w-5" />,
          tint: ['#a78bfa', '#6366f1'],
          active: pathname.startsWith('/hr/dashboard'),
        },
        {
          id: 'post-job',
          label: 'Post Job',
          description: 'Publish a new role with required skills, salary & notice period',
          badge: 'Create',
          icon: <PlusCircle className="h-5 w-5" />,
          tint: ['#34d399', '#22d3ee'],
          active: pathname === '/hr/jobs/new',
        }
      );
    }

    if (!user) {
      list.push(
        {
          id: 'login',
          label: 'Sign In',
          description: 'Authenticate via JWT into Candidate or HR workspace',
          badge: 'Auth',
          icon: <LogIn className="h-5 w-5" />,
          tint: ['#22d3ee', '#3b82f6'],
          active: pathname === '/login',
        },
        {
          id: 'register',
          label: 'Register',
          description: 'Create a new Candidate or HR Recruiter account',
          badge: 'Join',
          icon: <UserPlus className="h-5 w-5" />,
          tint: ['#a78bfa', '#ec4899'],
          active: pathname === '/register',
        }
      );
    } else {
      list.push({
        id: 'logout',
        label: 'Logout',
        description: 'Sign out safely and clear your active JWT session',
        badge: 'Exit',
        icon: <LogOut className="h-5 w-5" />,
        tint: ['#f43f5e', '#fb923c'],
      });
    }

    list.push({
      id: 'top',
      label: 'Back to Top',
      description: 'Smoothly scroll back to the top of the current view',
      badge: 'Scroll',
      icon: <ArrowUp className="h-5 w-5" />,
      tint: ['#94a3b8', '#475569'],
    });

    return list;
  }, [user, pathname]);

  const handleSelect = (id: string) => {
    if (id === 'jobs') navigate('/');
    else if (id === 'applications') navigate('/candidate/applications');
    else if (id === 'hr-studio') navigate('/hr/dashboard');
    else if (id === 'post-job') navigate('/hr/jobs/new');
    else if (id === 'login') navigate('/login');
    else if (id === 'register') navigate('/register');
    else if (id === 'logout') {
      logout();
      navigate('/login');
    } else if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-4">
      <MagneticDock
        items={items}
        magnetRadius={88}
        maxScale={1.45}
        lift={18}
        idleWave
        tooltip
        onSelect={handleSelect}
      />
    </div>
  );
}
