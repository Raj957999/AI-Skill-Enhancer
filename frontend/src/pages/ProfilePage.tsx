import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Zap, Target, Save, Camera, Mail, Briefcase, Star } from 'lucide-react';
import { useAuthStore } from '../store';
import { authApi } from '../api/client';
import toast from 'react-hot-toast';

const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];
const CAREER_GOALS = [
  'Full Stack Developer',
  'ML/AI Engineer',
  'DevOps Engineer',
  'Data Scientist',
  'Cloud Architect',
  'Product Manager',
  'Cybersecurity Engineer',
  'Backend Engineer',
  'Frontend Engineer',
  'Mobile Developer',
];

export default function ProfilePage() {
  const { user, setUser, token } = useAuthStore();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    career_goal: user?.career_goal || '',
    experience_level: user?.experience_level || 'beginner',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authApi.updateProfile(form);
      setUser({ ...user!, ...res.data.user }, token!);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const levelColors: Record<string, string> = {
    beginner: '#94a3b8',
    intermediate: '#60a5fa',
    advanced: '#a78bfa',
    expert: '#fbbf24',
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-black text-white">Profile Settings</h1>
        <p className="text-slate-500 text-xs mt-0.5">Manage your learner profile and preferences</p>
      </div>

      {/* Avatar Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black text-white"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 0 25px rgba(99,102,241,0.4)' }}
            >
              {(form.full_name || user?.email || 'U')[0].toUpperCase()}
            </div>
            <button
              id="btn-change-avatar"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-white"
              style={{ background: '#6366f1', border: '2px solid #0a0a1a' }}
            >
              <Camera size={12} />
            </button>
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">{user?.full_name || 'Learner'}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <span
                className="badge text-xs capitalize"
                style={{ background: `${levelColors[user?.experience_level || 'beginner']}22`, color: levelColors[user?.experience_level || 'beginner'], border: `1px solid ${levelColors[user?.experience_level || 'beginner']}44` }}
              >
                <Star size={10} />
                {user?.experience_level || 'beginner'}
              </span>
              <span className="text-indigo-400 text-xs">Level {user?.level || 1}</span>
              <span className="text-amber-400 text-xs">{(user?.total_xp || 0).toLocaleString()} XP</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total XP', value: (user?.total_xp || 0).toLocaleString(), icon: Zap, color: '#6366f1' },
          { label: 'Current Level', value: user?.level || 1, icon: Star, color: '#f59e0b' },
          { label: 'Day Streak', value: `${user?.streak_days || 0}🔥`, icon: Target, color: '#ef4444' },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ y: -2 }} className="stat-card text-center">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2" style={{ background: `${s.color}22` }}>
              <s.icon size={15} style={{ color: s.color }} />
            </div>
            <p className="text-white font-black">{s.value}</p>
            <p className="text-slate-500 text-xs">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Edit Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card space-y-5">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <User size={16} className="text-indigo-400" />
          Personal Information
        </h2>

        <div>
          <label className="text-slate-400 text-xs font-medium mb-1.5 block">Full Name</label>
          <div className="relative">
            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="profile-full-name"
              type="text"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              className="input-field pl-9"
              placeholder="Your full name"
            />
          </div>
        </div>

        <div>
          <label className="text-slate-400 text-xs font-medium mb-1.5 block">Email</label>
          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="email" value={user?.email || ''} disabled className="input-field pl-9 opacity-50 cursor-not-allowed" />
          </div>
        </div>

        <div>
          <label className="text-slate-400 text-xs font-medium mb-1.5 block">Bio</label>
          <textarea
            id="profile-bio"
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            className="input-field resize-none"
            rows={3}
            placeholder="Tell us about yourself, your background, and what you're learning..."
          />
        </div>

        <div>
          <label className="text-slate-400 text-xs font-medium mb-1.5 block flex items-center gap-1">
            <Briefcase size={12} />
            Career Goal
          </label>
          <select
            id="profile-career-goal"
            value={form.career_goal}
            onChange={e => setForm(f => ({ ...f, career_goal: e.target.value }))}
            className="input-field"
            style={{ appearance: 'none' }}
          >
            <option value="">Select your target role...</option>
            {CAREER_GOALS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div>
          <label className="text-slate-400 text-xs font-medium mb-2 block">Experience Level</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXPERIENCE_LEVELS.map((level) => (
              <button
                key={level}
                id={`level-${level}`}
                onClick={() => setForm(f => ({ ...f, experience_level: level }))}
                className="py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-all"
                style={
                  form.experience_level === level
                    ? { background: `${levelColors[level]}33`, color: levelColors[level], border: `1px solid ${levelColors[level]}66` }
                    : { background: 'rgba(99,102,241,0.05)', color: '#64748b', border: '1px solid rgba(99,102,241,0.1)' }
                }
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <motion.button
          id="btn-save-profile"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={saving}
          className="btn-primary w-full"
        >
          {saving ? <span className="spinner w-4 h-4" /> : <><Save size={16} />Save Changes</>}
        </motion.button>
      </motion.div>
    </div>
  );
}
