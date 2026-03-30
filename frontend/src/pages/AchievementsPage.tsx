import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Lock, Sparkles, Flame, Target, Zap } from 'lucide-react';
import { achievementsApi } from '../api/client';

const MOCK_ACHIEVEMENTS = [
  { key: 'first_assessment', title: 'Assessment Pioneer', description: 'Complete your first skill assessment', icon: '🎯', xp_reward: 100, rarity: 'common', earned: true, earned_at: '2026-03-20T10:00:00Z' },
  { key: 'chat_explorer', title: 'AI Companion', description: 'Send your first message to the AI mentor', icon: '🤖', xp_reward: 50, rarity: 'common', earned: true, earned_at: '2026-03-21T14:00:00Z' },
  { key: 'week_streak', title: 'Week Warrior', description: 'Maintain a 7-day learning streak', icon: '🔥', xp_reward: 200, rarity: 'rare', earned: true, earned_at: '2026-03-25T09:00:00Z' },
  { key: 'level_5', title: 'Rising Star', description: 'Reach level 5', icon: '🌟', xp_reward: 300, rarity: 'rare', earned: false },
  { key: 'skill_master', title: 'Skill Master', description: 'Reach 90% proficiency in any skill', icon: '⭐', xp_reward: 500, rarity: 'epic', earned: false },
  { key: 'challenge_king', title: 'Challenge Accepted', description: 'Complete 10 practice challenges', icon: '⚔️', xp_reward: 400, rarity: 'epic', earned: false },
  { key: 'path_completer', title: 'Path Finisher', description: 'Complete an entire learning path', icon: '🏆', xp_reward: 1000, rarity: 'legendary', earned: false },
];

const RARITY_STYLES: Record<string, { bg: string; border: string; badge: string; glow: string }> = {
  common: { bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.2)', badge: '#94a3b8', glow: 'none' },
  rare: { bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.25)', badge: '#60a5fa', glow: '0 0 20px rgba(59,130,246,0.15)' },
  epic: { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.3)', badge: '#a78bfa', glow: '0 0 25px rgba(139,92,246,0.2)' },
  legendary: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)', badge: '#fbbf24', glow: '0 0 30px rgba(245,158,11,0.25)' },
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState(MOCK_ACHIEVEMENTS);
  const [filter, setFilter] = useState<'all' | 'earned' | 'locked'>('all');
  const [totalXP, setTotalXP] = useState(0);

  useEffect(() => {
    achievementsApi.list()
      .then(r => setAchievements(r.data.achievements || MOCK_ACHIEVEMENTS))
      .catch(() => {});
    setTotalXP(achievements.filter(a => a.earned).reduce((sum, a) => sum + a.xp_reward, 0));
  }, []);

  const filtered = achievements.filter(a => {
    if (filter === 'earned') return a.earned;
    if (filter === 'locked') return !a.earned;
    return true;
  });

  const earned = achievements.filter(a => a.earned).length;
  const earnedXP = achievements.filter(a => a.earned).reduce((s, a) => s + a.xp_reward, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-white">Achievements</h1>
        <p className="text-slate-500 text-xs mt-0.5">Your gamification badges and XP rewards</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Earned', value: `${earned}/${achievements.length}`, icon: Trophy, color: '#f59e0b' },
          { label: 'XP From Badges', value: earnedXP.toLocaleString(), icon: Zap, color: '#6366f1' },
          { label: 'Completion', value: `${Math.round((earned / achievements.length) * 100)}%`, icon: Target, color: '#10b981' },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ y: -3 }} className="stat-card text-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2" style={{ background: `${s.color}22` }}>
              <s.icon size={18} style={{ color: s.color }} />
            </div>
            <p className="text-xl font-black text-white">{s.value}</p>
            <p className="text-slate-500 text-xs">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* XP Progress bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            Total Badge XP
          </h2>
          <span className="text-amber-400 font-bold text-sm">{earnedXP} / {achievements.reduce((s, a) => s + a.xp_reward, 0)} XP</span>
        </div>
        <div className="progress-bar h-3">
          <motion.div
            className="progress-bar-fill"
            style={{ background: 'linear-gradient(90deg, #f59e0b, #ef4444)' }}
            initial={{ width: 0 }}
            animate={{ width: `${(earnedXP / achievements.reduce((s, a) => s + a.xp_reward, 0)) * 100}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'earned', 'locked'] as const).map((f) => (
          <button
            key={f}
            id={`filter-${f}`}
            onClick={() => setFilter(f)}
            className="px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all"
            style={
              filter === f
                ? { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }
                : { background: 'rgba(99,102,241,0.08)', color: '#64748b', border: '1px solid rgba(99,102,241,0.12)' }
            }
          >
            {f}
          </button>
        ))}
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((achievement, i) => {
          const style = RARITY_STYLES[achievement.rarity];
          return (
            <motion.div
              key={achievement.key}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.03 }}
              className="p-5 rounded-2xl text-center cursor-pointer transition-all"
              style={{
                background: achievement.earned ? style.bg : 'rgba(15,15,40,0.5)',
                border: `1px solid ${achievement.earned ? style.border : 'rgba(99,102,241,0.08)'}`,
                boxShadow: achievement.earned ? style.glow : 'none',
                opacity: achievement.earned ? 1 : 0.5,
              }}
            >
              <div
                className="text-4xl mb-3 flex items-center justify-center w-16 h-16 rounded-2xl mx-auto"
                style={{
                  background: achievement.earned ? style.bg : 'rgba(255,255,255,0.03)',
                  filter: achievement.earned ? 'none' : 'grayscale(1)',
                }}
              >
                {achievement.earned ? achievement.icon : <Lock size={24} className="text-slate-600" />}
              </div>

              <div
                className="badge mx-auto mb-2 text-[10px] capitalize"
                style={{ background: `${style.badge}22`, color: style.badge, border: `1px solid ${style.badge}44` }}
              >
                {achievement.rarity}
              </div>

              <h3 className="text-white font-bold text-sm mb-1">{achievement.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-3">{achievement.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-amber-400 text-xs font-bold flex items-center gap-1">
                  <Star size={10} />
                  {achievement.xp_reward} XP
                </span>
                {achievement.earned && achievement.earned_at && (
                  <span className="text-slate-600 text-[10px]">
                    {new Date(achievement.earned_at).toLocaleDateString()}
                  </span>
                )}
              </div>

              {achievement.earned && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                  style={{ background: '#10b981' }}
                >
                  ✓
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
