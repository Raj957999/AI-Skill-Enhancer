import axios from 'axios';

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const storage = localStorage.getItem('auth-storage');
  if (storage) {
    try {
      const { state } = JSON.parse(storage);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    } catch (_) {}
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; full_name: string }) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: Record<string, any>) => api.put('/auth/profile', data),
  analyzeVideoIntro: (file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    return api.post('/ml/analyze-intro', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ── Skills ────────────────────────────────────────────────
export const skillsApi = {
  listSkills: (category?: string) => api.get('/skills/list', { params: { category } }),
  mySkills: () => api.get('/skills/my-skills'),
  analyzeSkills: (context?: string) => api.post('/skills/analyze', { context }),
  getGaps: () => api.get('/skills/gaps'),
  updateSkill: (skill_id: string, proficiency_score: number) => api.post('/skills/update', { skill_id, proficiency_score }),
};

// ── Chatbot ───────────────────────────────────────────────
export const chatApi = {
  sendMessage: (message: string, session_id?: string) => api.post('/chat/message', { message, session_id }),
  getHistory: (session_id?: string) => api.get('/chat/history', { params: { session_id } }),
  newSession: () => api.post('/chat/sessions'),
};

// ── Learning ──────────────────────────────────────────────
export const learningApi = {
  getPath: () => api.get('/learning/path'),
  generatePath: (goal: string, target_role: string) => api.post('/learning/path/generate', { goal, target_role }),
  listModules: (skill_id?: string, difficulty?: string) => api.get('/learning/modules', { params: { skill_id, difficulty } }),
  getProgress: () => api.get('/learning/progress'),
  updateProgress: (data: Record<string, any>) => api.post('/learning/progress/update', data),
  getChallenges: (skill_id?: string, difficulty?: string) => api.get('/learning/challenges', { params: { skill_id, difficulty } }),
};

// ── Analytics ─────────────────────────────────────────────
export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSkillRadar: () => api.get('/analytics/skill-radar'),
  getCareerRecs: () => api.get('/analytics/career-recommendations'),
};

// ── Achievements ──────────────────────────────────────────
export const achievementsApi = {
  list: () => api.get('/achievements/list'),
  award: (achievement_key: string) => api.post('/achievements/award', { achievement_key }),
};

// ── ML ────────────────────────────────────────────────────
export const mlApi = {
  status: () => api.get('/ml/status'),
  generateAssessment: (skill_id: string, difficulty: string) => api.post('/ml/generate-assessment', { skill_id, difficulty }),
};

export default api;
