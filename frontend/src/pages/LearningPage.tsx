import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Star, Play, CheckCircle, Lock, Filter, Zap, ChevronRight, Target } from 'lucide-react';
import { learningApi } from '../api/client';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const TABS = ['All', 'In Progress', 'Completed', 'Challenges'];

const MOCK_MODULES = [
  { id: '1', title: 'React Advanced Patterns', skill: 'React', difficulty: 'advanced', type: 'interactive', duration_minutes: 240, xp_reward: 300, progress: 65, status: 'in_progress', tags: ['hooks', 'performance'] },
  { id: '2', title: 'Python Machine Learning Basics', skill: 'Python', difficulty: 'intermediate', type: 'video', duration_minutes: 360, xp_reward: 400, progress: 30, status: 'in_progress', tags: ['scikit-learn', 'pandas'] },
  { id: '3', title: 'System Design Fundamentals', skill: 'System Design', difficulty: 'advanced', type: 'article', duration_minutes: 480, xp_reward: 500, progress: 0, status: 'not_started', tags: ['scalability', 'microservices'] },
  { id: '4', title: 'TypeScript Deep Dive', skill: 'TypeScript', difficulty: 'intermediate', type: 'coding', duration_minutes: 200, xp_reward: 250, progress: 100, status: 'completed', tags: ['types', 'generics'] },
  { id: '5', title: 'Database Design & SQL', skill: 'Databases', difficulty: 'beginner', type: 'interactive', duration_minutes: 180, xp_reward: 200, progress: 100, status: 'completed', tags: ['sql', 'indexing'] },
  { id: '6', title: 'Docker & Kubernetes', skill: 'DevOps', difficulty: 'intermediate', type: 'project', duration_minutes: 300, xp_reward: 450, progress: 0, status: 'not_started', tags: ['containers', 'orchestration'] },
];

const MOCK_CHALLENGES = [
  { id: 'c1', title: 'Binary Search Tree Implementation', skill: 'Algorithms', difficulty: 'medium', type: 'coding', time_limit_minutes: 60, xp_reward: 150 },
  { id: 'c2', title: 'Design a Rate Limiter', skill: 'System Design', difficulty: 'hard', type: 'design', time_limit_minutes: 90, xp_reward: 300 },
  { id: 'c3', title: 'Debug the ML Pipeline', skill: 'ML/AI', difficulty: 'hard', type: 'debugging', time_limit_minutes: 45, xp_reward: 200 },
];

const difficultyColors: Record<string, string> = {
  beginner: '#10b981',
  intermediate: '#6366f1',
  advanced: '#8b5cf6',
  expert: '#f59e0b',
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444',
};

export default function LearningPage() {
  const [activeTab, setActiveTab] = useState('All');
  const [modules, setModules] = useState(MOCK_MODULES);
  const [aiPathLoading, setAiPathLoading] = useState(false);
  const [goal, setGoal] = useState('');
  const [showPathModal, setShowPathModal] = useState(false);
  const navigate = useNavigate();

  const filtered = modules.filter((m) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'In Progress') return m.status === 'in_progress';
    if (activeTab === 'Completed') return m.status === 'completed';
    return true;
  });

  const generatePath = async () => {
    if (!goal.trim()) { toast.error('Enter a learning goal'); return; }
    setAiPathLoading(true);
    try {
      await learningApi.generatePath(goal, '');
      toast.success('Learning path generated! 🚀');
      setShowPathModal(false);
    } catch {
      toast.error('Backend error: Could not generate AI Path');
    } finally {
      setAiPathLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Learning Center</h1>
          <p className="text-slate-500 text-xs mt-0.5">Your personalized AI learning modules</p>
        </div>
        <motion.button
          id="btn-generate-path"
          whileHover={{ scale: 1.03 }}
          onClick={() => setShowPathModal(true)}
          className="btn-primary text-sm"
        >
          <Zap size={15} />
          Generate AI Path
        </motion.button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'In Progress', value: modules.filter(m => m.status === 'in_progress').length, color: '#6366f1' },
          { label: 'Completed', value: modules.filter(m => m.status === 'completed').length, color: '#10b981' },
          { label: 'Total XP Available', value: `${modules.reduce((a, m) => a + m.xp_reward, 0).toLocaleString()}`, color: '#f59e0b' },
        ].map((s) => (
          <div key={s.label} className="stat-card text-center">
            <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="text-slate-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab}
            id={`tab-${tab.toLowerCase().replace(' ', '-')}`}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={
              activeTab === tab
                ? { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', boxShadow: '0 0 15px rgba(99,102,241,0.4)' }
                : { background: 'rgba(99,102,241,0.08)', color: '#64748b', border: '1px solid rgba(99,102,241,0.12)' }
            }
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Modules Grid */}
      {activeTab !== 'Challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((mod, i) => (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="card cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className="badge text-xs"
                  style={{ background: `${difficultyColors[mod.difficulty]}22`, color: difficultyColors[mod.difficulty], border: `1px solid ${difficultyColors[mod.difficulty]}44` }}
                >
                  {mod.difficulty}
                </span>
                {mod.status === 'completed' ? (
                  <CheckCircle size={18} className="text-emerald-400" />
                ) : mod.status === 'in_progress' ? (
                  <Play size={18} className="text-indigo-400" />
                ) : (
                  <Lock size={18} className="text-slate-600" />
                )}
              </div>

              <h3 className="text-white font-semibold text-sm mb-1">{mod.title}</h3>
              <p className="text-slate-500 text-xs mb-3">{mod.skill} · {mod.type}</p>

              <div className="flex flex-wrap gap-1 mb-3">
                {mod.tags.map(t => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-full text-indigo-400" style={{ background: 'rgba(99,102,241,0.1)' }}>
                    #{t}
                  </span>
                ))}
              </div>

              <div className="progress-bar mb-2">
                <motion.div
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${mod.progress}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{mod.progress}% · {Math.round(mod.duration_minutes / 60)}h</span>
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <Star size={11} />
                  {mod.xp_reward} XP
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Challenges */}
      {activeTab === 'Challenges' && (
        <div className="space-y-3">
          {MOCK_CHALLENGES.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ x: 4 }}
              className="card flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${difficultyColors[c.difficulty]}22` }}>
                  <Target size={18} style={{ color: difficultyColors[c.difficulty] }} />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">{c.title}</h3>
                  <p className="text-slate-500 text-xs">{c.skill} · {c.type} · {c.time_limit_minutes} min</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="badge text-xs"
                  style={{ background: `${difficultyColors[c.difficulty]}22`, color: difficultyColors[c.difficulty], border: `1px solid ${difficultyColors[c.difficulty]}44` }}
                >
                  {c.difficulty}
                </span>
                <span className="text-amber-400 text-xs font-bold">{c.xp_reward} XP</span>
                <ChevronRight size={16} className="text-slate-600" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* AI Path Modal */}
      {showPathModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-8 max-w-md w-full"
          >
            <h2 className="text-white font-bold text-lg mb-2">Generate AI Learning Path</h2>
            <p className="text-slate-400 text-sm mb-5">Tell the AI your goal and it will create a personalized roadmap.</p>
            <textarea
              id="input-learning-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Become a senior full-stack engineer specializing in React and Node.js..."
              className="input-field resize-none mb-4"
              rows={3}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowPathModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button id="btn-confirm-generate" onClick={generatePath} disabled={aiPathLoading} className="btn-primary flex-1">
                {aiPathLoading ? <span className="spinner w-4 h-4" /> : <><Zap size={15} />Generate</>}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
