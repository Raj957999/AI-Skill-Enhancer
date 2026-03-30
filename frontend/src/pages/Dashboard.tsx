import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap, TrendingUp, BookOpen, MessageSquare, Trophy, Target,
  ArrowRight, Brain, Activity, Star, ChevronRight,
} from 'lucide-react';
import { analyticsApi, skillsApi } from '../api/client';
import { useAuthStore, useSkillStore } from '../store';
import { useNavigate } from 'react-router-dom';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { setAnalysis, setAnalyzing } = useSkillStore();
  const navigate = useNavigate();
  const [dashData, setDashData] = useState<any>(null);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [dash, radar] = await Promise.all([
        analyticsApi.getDashboard(),
        analyticsApi.getSkillRadar(),
      ]);
      setDashData(dash.data);
      setRadarData(radar.data.radar || generateMockRadar());
    } catch {
      setDashData(getMockDashboard());
      setRadarData(generateMockRadar());
    } finally {
      setLoading(false);
    }
  };

  const runSkillAnalysis = async () => {
    setAnalyzing(true);
    toast.loading('Analyzing your skills with AI...', { id: 'analysis' });
    try {
      const res = await skillsApi.analyzeSkills();
      setAnalysis(res.data.analysis.skill_gaps || [], res.data.analysis.recommendations || []);
      toast.success('Skill analysis complete! 🧠', { id: 'analysis' });
    } catch {
      toast.error('Backend error: Could not complete AI Analysis', { id: 'analysis' });
    } finally {
      setAnalyzing(false);
    }
  };

  const stats = dashData?.stats || getMockDashboard().stats;
  const achievements = dashData?.recent_achievements || [];
  const assessHistory = (dashData?.assessment_history || getMockHistory()).map((a: any, i: number) => ({
    session: `S${i + 1}`,
    score: a.score || Math.round(60 + Math.random() * 35),
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-10 h-10" />
      </div>
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      {/* ── Welcome Banner ──────────────────────────────── */}
      <motion.div variants={itemVariants} className="gradient-border">
        <div
          className="rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <div>
            <h1 className="text-2xl font-black text-white mb-1">
              Welcome back, <span className="gradient-text">{user?.full_name || 'Learner'}</span> 👋
            </h1>
            <p className="text-slate-400 text-sm">
              Level {user?.level || 1} · {user?.streak_days || 0} day streak · {(user?.total_xp || 0).toLocaleString()} XP total
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <motion.button
              id="btn-run-analysis"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={runSkillAnalysis}
              className="btn-primary text-sm"
            >
              <Brain size={16} />
              Analyze My Skills
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              onClick={() => navigate('/chat')}
              className="btn-secondary text-sm"
            >
              <MessageSquare size={16} />
              Ask AI Mentor
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── Stats Grid ──────────────────────────────────── */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Modules Done', value: stats.modules_completed, icon: BookOpen, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Avg Score', value: `${stats.avg_assessment_score}%`, icon: TrendingUp, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'AI Chats', value: stats.chat_sessions, icon: MessageSquare, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
          { label: 'Achievements', value: achievements.length || 3, icon: Trophy, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -3, scale: 1.02 }}
            className="stat-card"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <ChevronRight size={16} className="text-slate-600" />
            </div>
            <p className="text-2xl font-black text-white">{stat.value}</p>
            <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Charts Row ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Radar */}
        <motion.div variants={itemVariants} className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Skill Radar</h2>
            <span className="badge badge-rare">
              <Activity size={10} />
              Live
            </span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(99,102,241,0.2)" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Radar name="Proficiency" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Progress Chart */}
        <motion.div variants={itemVariants} className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Assessment Progress</h2>
            <span className="text-indigo-400 text-xs">{assessHistory.length} sessions</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={assessHistory}>
              <CartesianGrid stroke="rgba(99,102,241,0.1)" strokeDasharray="3 3" />
              <XAxis dataKey="session" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15,15,40,0.95)',
                  border: '1px solid rgba(99,102,241,0.3)',
                  borderRadius: '10px',
                  color: '#f1f5f9',
                }}
              />
              <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6, fill: '#8b5cf6' }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Learning Path Preview ──────────────────────── */}
      <motion.div variants={itemVariants} className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-white font-semibold">Your Learning Path</h2>
            <p className="text-slate-500 text-xs mt-0.5">AI-curated modules for your skill level</p>
          </div>
          <button onClick={() => navigate('/learning')} className="btn-secondary text-xs">
            View All
            <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {getMockModules().map((mod, i) => (
            <motion.div
              key={mod.title}
              whileHover={{ scale: 1.02 }}
              className="p-4 rounded-xl transition-all cursor-pointer"
              style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" style={{ background: 'rgba(99,102,241,0.2)' }}>
                  {mod.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-sm font-semibold truncate">{mod.title}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{mod.duration}</p>
                </div>
              </div>
              <div className="mt-3 progress-bar">
                <motion.div
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${mod.progress}%` }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                />
              </div>
              <p className="text-indigo-400 text-xs mt-1.5">{mod.progress}% complete</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Quick Actions ──────────────────────────────── */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Start Quiz', icon: Target, color: '#6366f1', action: () => navigate('/learning') },
          { label: 'AI Mentor', icon: MessageSquare, color: '#06b6d4', action: () => navigate('/chat') },
          { label: 'View Skills', icon: Star, color: '#8b5cf6', action: () => navigate('/analytics') },
          { label: 'Achievements', icon: Trophy, color: '#f59e0b', action: () => navigate('/achievements') },
        ].map((item) => (
          <motion.button
            key={item.label}
            id={`quick-action-${item.label.toLowerCase().replace(' ', '-')}`}
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={item.action}
            className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all"
            style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${item.color}22` }}>
              <item.icon size={20} style={{ color: item.color }} />
            </div>
            <span className="text-slate-300 text-xs font-medium">{item.label}</span>
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}

// ── Mock Data ─────────────────────────────────────────────
function getMockDashboard() {
  return {
    stats: { modules_completed: 14, total_modules: 28, overall_progress: 50, avg_assessment_score: 78, total_assessments: 12, chat_sessions: 8 },
  };
}

function generateMockRadar() {
  return [
    { skill: 'Python', score: 82 },
    { skill: 'React', score: 74 },
    { skill: 'ML/AI', score: 61 },
    { skill: 'DevOps', score: 48 },
    { skill: 'System Design', score: 55 },
    { skill: 'Databases', score: 70 },
  ];
}

function getMockHistory() {
  return Array.from({ length: 8 }, (_, i) => ({ score: 55 + i * 5 + Math.round(Math.random() * 10) }));
}

function getMockModules() {
  return [
    { title: 'React Advanced Patterns', duration: '4 hrs · Interactive', progress: 65, icon: '⚛️' },
    { title: 'Python ML Fundamentals', duration: '6 hrs · Video', progress: 30, icon: '🐍' },
    { title: 'System Design Mastery', duration: '8 hrs · Project', progress: 10, icon: '🏗️' },
  ];
}
