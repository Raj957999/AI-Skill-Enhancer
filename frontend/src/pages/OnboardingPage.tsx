import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Video, Upload, Sparkles, Check, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store';

export default function OnboardingPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [, setAnalysisDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleProcessVideo = async () => {
    if (!file) return;
    setLoading(true);
    toast.loading('AI is analyzing your video...', { id: 'onboard' });
    
    try {
      const res = await authApi.analyzeVideoIntro(file);
      
      // Update global user state with extracted profile
      const updatedUser = { ...user, ...res.data.profile };
      setUser(updatedUser, useAuthStore.getState().token!);
      
      setAnalysisDone(true);
      toast.success('Profile created successfully! 🚀', { id: 'onboard' });
      
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to analyze video. Ensure Backend and Gemini keys are set.', { id: 'onboard' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full"
      >
        <div className="text-center mb-8">
          <motion.div
            animate={{ boxShadow: ['0 0 20px rgba(99,102,241,0.4)', '0 0 40px rgba(99,102,241,0.8)', '0 0 20px rgba(99,102,241,0.4)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            <Sparkles size={28} className="text-white" />
          </motion.div>
          <h1 className="text-3xl font-black text-white mb-2">Build Your AI Profile</h1>
          <p className="text-slate-400 text-sm">Upload a short video or audio clip introducing yourself, your background, and your career goals. Our multimodal AI will do the rest.</p>
        </div>

        <div className="glass p-8 text-center space-y-6">
          {!file ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-all hover:bg-white/5"
              style={{ borderColor: 'rgba(99,102,241,0.3)' }}
            >
              <Video size={48} className="mx-auto text-indigo-400 mb-4" />
              <h3 className="text-white font-semibold mb-1">Upload Intro Video</h3>
              <p className="text-slate-500 text-xs">MP4, WebM, or Audio up to 10MB</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-black/50 border border-indigo-500/30 aspect-video flex items-center justify-center">
                <video src={preview!} controls className="max-h-full max-w-full" />
              </div>
              <div className="flex gap-3">
                <button 
                  disabled={loading}
                  onClick={() => { setFile(null); setPreview(null); }} 
                  className="btn-ghost flex-1 justify-center"
                >
                  Retake / Reselect
                </button>
                <button 
                  disabled={loading}
                  onClick={handleProcessVideo} 
                  className="btn-primary flex-1 shadow-glow"
                >
                  {loading ? (
                    <><span className="spinner w-4 h-4 mr-2" /> Processing...</>
                  ) : (
                    <><Sparkles size={16} /> Auto-Generate Profile</>
                  )}
                </button>
              </div>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="video/*, audio/*" 
            className="hidden" 
            capture="user"
          />
        </div>

        <div className="mt-6 text-center">
          <button onClick={() => navigate('/')} className="text-slate-500 text-xs hover:text-white flex items-center justify-center mx-auto gap-1 transition-colors">
            Skip for now <ArrowRight size={12} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
