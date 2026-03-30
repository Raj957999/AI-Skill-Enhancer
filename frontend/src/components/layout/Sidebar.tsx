import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, MessageSquare, BookOpen, BarChart3,
  Trophy, User, ChevronLeft, ChevronRight, Zap, LogOut,
} from 'lucide-react';
import { useAuthStore, useUIStore } from '../../store';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard', id: 'nav-dashboard' },
  { path: '/chat', icon: MessageSquare, label: 'AI Mentor', id: 'nav-chat' },
  { path: '/learning', icon: BookOpen, label: 'Learning', id: 'nav-learning' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics', id: 'nav-analytics' },
  { path: '/achievements', icon: Trophy, label: 'Achievements', id: 'nav-achievements' },
  { path: '/profile', icon: User, label: 'Profile', id: 'nav-profile' },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 260 : 72 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-full z-50 flex flex-col overflow-hidden"
      style={{
        background: 'rgba(10, 10, 26, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(99, 102, 241, 0.15)',
      }}
    >
      {/* ── Logo ────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-indigo-500/10">
        <div
          className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
        >
          <Zap size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-white font-bold text-sm leading-none">AI Skill</p>
              <p className="text-indigo-400 text-[11px] font-medium">Enhancer</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Nav Items ───────────────────────────────────── */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            id={item.id}
            end={item.path === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={18}
                  className={`flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}
                />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap text-sm"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User / Logout ────────────────────────────────── */}
      <div className="p-3 border-t border-indigo-500/10 space-y-2">
        {sidebarOpen && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 px-3 py-2 rounded-xl"
            style={{ background: 'rgba(99, 102, 241, 0.08)' }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              {(user.full_name || user.email || 'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.full_name || 'User'}</p>
              <p className="text-indigo-400 text-[10px] capitalize">{user.experience_level} · Lv.{user.level}</p>
            </div>
          </motion.div>
        )}

        <button id="btn-logout" onClick={handleLogout} className="sidebar-link w-full">
          <LogOut size={18} className="text-slate-500 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Logout</span>}
        </button>
      </div>

      {/* ── Toggle Button ────────────────────────────────── */}
      <button
        id="btn-sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
        style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: '2px solid #0a0a1a' }}
      >
        {sidebarOpen ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </button>
    </motion.aside>
  );
}
