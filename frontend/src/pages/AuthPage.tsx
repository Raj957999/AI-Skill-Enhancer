import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', full_name: '' });
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'register') {
        await authApi.register(form);
        toast.success('Account created! Please log in.');
        setMode('login');
      } else {
        const res = await authApi.login({ email: form.email, password: form.password });
        setUser(res.data.user, res.data.access_token);
        toast.success(`Welcome back, ${res.data.user.full_name || 'Learner'}! 🚀`);
        if (!res.data.user.career_goal) {
          navigate('/onboarding');
        } else {
          navigate('/');
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Demo login shortcut
  const demoLogin = () => {
    setForm({ email: 'demo@aiskill.io', password: 'Demo1234!', full_name: 'Demo User' });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse 80% 80% at 50% -20%, rgba(99,102,241,0.3), transparent), radial-gradient(ellipse at 80% 80%, rgba(139,92,246,0.2), transparent), #0a0a1a',
        zIndex: 1,
      }}
    >
      {/* Decorative orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: '#6366f1' }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none" style={{ background: '#8b5cf6' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ boxShadow: ['0 0 20px rgba(99,102,241,0.4)', '0 0 40px rgba(99,102,241,0.8)', '0 0 20px rgba(99,102,241,0.4)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            <Zap size={28} className="text-white" />
          </motion.div>
          <h1 className="text-3xl font-black text-white mb-2">
            AI Skill <span className="gradient-text">Enhancer</span>
          </h1>
          <p className="text-slate-400 text-sm">Supercharge your career with AI-powered learning</p>
        </div>

        {/* Card */}
        <div className="glass p-8">
          {/* Tab switcher */}
          <div className="flex rounded-xl overflow-hidden mb-6 p-1" style={{ background: 'rgba(99,102,241,0.1)' }}>
            {(['login', 'register'] as const).map((tab) => (
              <button
                id={`auth-tab-${tab}`}
                key={tab}
                onClick={() => setMode(tab)}
                className="flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200"
                style={
                  mode === tab
                    ? { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }
                    : { color: '#64748b' }
                }
              >
                {tab === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="input-full-name"
                      name="full_name"
                      type="text"
                      placeholder="Full Name"
                      value={form.full_name}
                      onChange={handleChange}
                      className="input-field pl-9"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="input-email"
                name="email"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
                className="input-field pl-9"
                required
              />
            </div>

            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="input-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="input-field pl-9 pr-10"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <button
              id="btn-auth-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? (
                <span className="spinner w-4 h-4" />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Demo shortcut */}
          <div className="mt-4 text-center">
            <button
              id="btn-demo-login"
              onClick={demoLogin}
              className="flex items-center gap-1.5 mx-auto text-xs text-slate-500 hover:text-indigo-400 transition-colors"
            >
              <Sparkles size={12} />
              Fill demo credentials
            </button>
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          By continuing, you agree to our Terms of Service & Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
