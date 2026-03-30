import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, Brain, Target, Activity,
  ArrowUp, ArrowDown, Zap,
} from 'lucide-react';
import { analyticsApi } from '../api/client';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  AreaChart, Area,
} from 'recharts';

const MOCK_RADAR = [
  { skill: 'Python', score: 82 },
  { skill: 'React', score: 74 },
  { skill: 'ML/AI', score: 61 },
  { skill: 'DevOps', score: 48 },
  { skill: 'System Design', score: 55 },
  { skill: 'Databases', score: 70 },
  { skill: 'TypeScript', score: 78 },
];

const MOCK_TREND = Array.from({ length: 8 }, (_, i) => ({
  week: `W${i + 1}`,
  score: 55 + i * 4 + Math.round(Math.random() * 8),
  xp: 200 + i * 80 + Math.round(Math.random() * 100),
}));

const CAREER_RECS = [
  { role: 'Senior Full Stack Engineer', match: 87, color: '#6366f1', icon: '💻' },
  { role: 'ML Engineer', match: 72, color: '#8b5cf6', icon: '🤖' },
  { role: 'DevOps / Cloud Architect', match: 58, color: '#06b6d4', icon: '☁️' },
  { role: 'Tech Lead / Engineering Manager', match: 65, color: '#10b981', icon: '🏗️' },
];

const customTooltipStyle = {
  contentStyle: {
    background: 'rgba(15,15,40,0.95)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '10px',
    color: '#f1f5f9',
    fontSize: '12px',
  },
};

export default function AnalyticsPage() {
  const [radarData, setRadarData] = useState(MOCK_RADAR);
  const [trend, setTrend] = useState(MOCK_TREND);
  const [careerRecs, setCareerRecs] = useState(CAREER_RECS);
  const [gaps, setGaps] = useState(getMockGaps());

  useEffect(() => {
    analyticsApi.getSkillRadar().then(r => setRadarData(r.data.radar || MOCK_RADAR)).catch(() => {});
    analyticsApi.getCareerRecs().then(r => setCareerRecs(r.data.recommendations || CAREER_RECS)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-white">Skill Analytics</h1>
        <p className="text-slate-500 text-xs mt-0.5">AI-powered insights into your skill development</p>
      </div>

      {/* ── Top Stats ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Overall Level', value: 'Intermediate', icon: Brain, change: '+12%', up: true },
          { label: 'Skills Tracked', value: '7', icon: Target, change: '+2 this week', up: true },
          { label: 'Avg Proficiency', value: '66%', icon: BarChart3, change: '+8% vs last month', up: true },
          { label: 'Weakest Area', value: 'DevOps', icon: Activity, change: '48% proficiency', up: false },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            className="stat-card"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}>
                <s.icon size={16} className="text-indigo-400" />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-semibold ${s.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {s.up ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
              </span>
            </div>
            <p className="text-white font-black text-lg">{s.value}</p>
            <p className="text-slate-500 text-xs">{s.label}</p>
            <p className="text-slate-600 text-[10px] mt-1">{s.change}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Charts ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Radar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Target size={16} className="text-indigo-400" />
            Skill Proficiency Radar
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(99,102,241,0.15)" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Radar name="Current" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} dot />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Skill Bar Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-indigo-400" />
            Proficiency Breakdown
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={radarData} layout="vertical">
              <CartesianGrid stroke="rgba(99,102,241,0.1)" strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis dataKey="skill" type="category" width={90} tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip {...customTooltipStyle} />
              <Bar dataKey="score" fill="#6366f1" radius={[0, 4, 4, 0]}
                style={{ filter: 'drop-shadow(0 0 6px rgba(99,102,241,0.4))' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Progress Trend */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-emerald-400" />
          Learning Progress Over Time
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorXP" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(99,102,241,0.1)" strokeDasharray="3 3" />
            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip {...customTooltipStyle} />
            <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fill="url(#colorScore)" name="Score %" />
            <Area type="monotone" dataKey="xp" stroke="#10b981" strokeWidth={2} fill="url(#colorXP)" name="XP Earned" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Skill Gaps */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="card">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Zap size={16} className="text-amber-400" />
          Detected Knowledge Gaps
        </h2>
        <div className="space-y-3">
          {gaps.map((gap, i) => (
            <motion.div
              key={gap.skill}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 p-3 rounded-xl"
              style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.1)' }}
            >
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white text-sm font-medium">{gap.skill}</span>
                  <span className={`text-xs font-semibold badge ${gap.priority === 'high' ? 'text-rose-400' : gap.priority === 'medium' ? 'text-amber-400' : 'text-emerald-400'}`}
                    style={{ background: gap.priority === 'high' ? 'rgba(239,68,68,0.1)' : gap.priority === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)' }}>
                    {gap.priority} priority
                  </span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-bar-fill"
                    style={{ background: gap.priority === 'high' ? 'linear-gradient(90deg, #ef4444, #f59e0b)' : 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${gap.score}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                  />
                </div>
                <p className="text-slate-500 text-xs mt-1">{gap.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Career Recommendations */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="card">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Brain size={16} className="text-violet-400" />
          AI Career Matches
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CAREER_RECS.map((rec, i) => (
            <motion.div
              key={rec.role}
              whileHover={{ scale: 1.02, y: -2 }}
              className="p-4 rounded-xl cursor-pointer"
              style={{ background: `${rec.color}11`, border: `1px solid ${rec.color}33` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{rec.icon}</span>
                <div>
                  <p className="text-white font-semibold text-sm">{rec.role}</p>
                  <p className="text-slate-500 text-xs">{rec.match}% skill match</p>
                </div>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${rec.match}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  style={{ background: `linear-gradient(90deg, ${rec.color}, ${rec.color}aa)` }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function getMockGaps() {
  return [
    { skill: 'DevOps & Cloud Infrastructure', score: 48, priority: 'high', description: 'Limited experience with CI/CD pipelines, Docker, and Kubernetes' },
    { skill: 'System Design at Scale', score: 55, priority: 'high', description: 'Needs exposure to distributed systems and microservices architecture' },
    { skill: 'Machine Learning & AI', score: 61, priority: 'medium', description: 'Good foundation but needs hands-on model training projects' },
    { skill: 'Advanced React Patterns', score: 74, priority: 'low', description: 'Performance optimization and advanced state management patterns' },
  ];
}
