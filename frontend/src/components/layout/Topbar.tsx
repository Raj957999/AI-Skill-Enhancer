import { Bell, Search, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../store';
import { motion } from 'framer-motion';

export default function Topbar() {
  const user = useAuthStore((s) => s.user);

  return (
    <header
      className="flex items-center justify-between px-6 py-4 flex-shrink-0"
      style={{
        background: 'rgba(10, 10, 26, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(99, 102, 241, 0.1)',
      }}
    >
      {/* Search */}
      <div className="relative max-w-sm w-full">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          id="topbar-search"
          type="text"
          placeholder="Search skills, modules, topics..."
          className="input-field pl-9 py-2 text-xs w-full"
        />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* XP Badge */}
        {user && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
            style={{
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              color: '#a5b4fc',
            }}
          >
            <Sparkles size={12} className="text-indigo-400" />
            <span>{user.total_xp?.toLocaleString() || 0} XP</span>
          </motion.div>
        )}

        {/* Notification bell */}
        <button
          id="btn-notifications"
          className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all"
        >
          <Bell size={18} />
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: '#6366f1', boxShadow: '0 0 6px rgba(99,102,241,0.8)' }}
          />
        </button>

        {/* Avatar */}
        {user && (
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            {(user.full_name || user.email || 'U')[0].toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
}
