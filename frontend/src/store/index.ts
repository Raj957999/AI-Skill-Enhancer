import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  auth_id: string;
  email: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
  role: string;
  bio: string | null;
  career_goal: string | null;
  experience_level: string;
  total_xp: number;
  level: number;
  streak_days: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      setUser: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// ─── Skill Store ───────────────────────────────────────────
interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency_score: number;
}

interface SkillState {
  skills: Skill[];
  skillGaps: any[];
  recommendations: any[];
  isAnalyzing: boolean;
  setSkills: (skills: Skill[]) => void;
  setAnalysis: (gaps: any[], recs: any[]) => void;
  setAnalyzing: (v: boolean) => void;
}

export const useSkillStore = create<SkillState>()((set) => ({
  skills: [],
  skillGaps: [],
  recommendations: [],
  isAnalyzing: false,
  setSkills: (skills) => set({ skills }),
  setAnalysis: (skillGaps, recommendations) => set({ skillGaps, recommendations }),
  setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
}));

// ─── Chat Store ────────────────────────────────────────────
interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatState {
  messages: Message[];
  sessionId: string | null;
  isLoading: boolean;
  addMessage: (msg: Message) => void;
  setSession: (id: string) => void;
  clearMessages: () => void;
  setLoading: (v: boolean) => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  messages: [],
  sessionId: null,
  isLoading: false,
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setSession: (sessionId) => set({ sessionId }),
  clearMessages: () => set({ messages: [], sessionId: null }),
  setLoading: (isLoading) => set({ isLoading }),
}));

// ─── UI Store ──────────────────────────────────────────────
interface UIState {
  sidebarOpen: boolean;
  activePage: string;
  setSidebarOpen: (v: boolean) => void;
  setActivePage: (page: string) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  activePage: 'dashboard',
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setActivePage: (activePage) => set({ activePage }),
}));
