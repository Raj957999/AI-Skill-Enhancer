import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, RefreshCw, MessageSquare, Lightbulb, Code } from 'lucide-react';
import { chatApi } from '../api/client';
import { useChatStore } from '../store';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-bl-sm max-w-xs" style={{ background: 'rgba(15,15,40,0.9)', border: '1px solid rgba(99,102,241,0.2)' }}>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
      <span className="text-slate-500 text-xs">AI is thinking...</span>
    </div>
  );
}

const QUICK_PROMPTS = [
  { icon: Lightbulb, text: 'Explain machine learning in simple terms' },
  { icon: Code, text: 'Generate a Python practice exercise for me' },
  { icon: MessageSquare, text: 'What should I learn next based on my level?' },
  { icon: Sparkles, text: 'Create a 30-day learning plan for React' },
];

export default function ChatPage() {
  const { messages, sessionId, isLoading, addMessage, setSession, clearMessages, setLoading } = useChatStore();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;

    setInput('');
    const userMsg = { role: 'user' as const, content: msg, timestamp: new Date() };
    addMessage(userMsg);
    setLoading(true);

    try {
      const res = await chatApi.sendMessage(msg, sessionId || undefined);
      const { reply, session_id, suggestions } = res.data;
      if (session_id && !sessionId) setSession(session_id);

      const aiMsg = { role: 'assistant' as const, content: reply, timestamp: new Date() };
      addMessage(aiMsg);
    } catch (err: any) {
      addMessage({ role: 'assistant', content: 'Apologies, but I am unable to connect to the brain. Please ensure the backend is running and OPENAI_API_KEY is configured.', timestamp: new Date() });
      toast.error('AI Mentor Error');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const startNewChat = () => {
    clearMessages();
    toast.success('New conversation started');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]" style={{ position: 'relative', zIndex: 1 }}>
      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Bot size={22} className="text-indigo-400" />
            AI Mentor
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Your personal AI learning companion</p>
        </div>
        <button
          id="btn-new-chat"
          onClick={startNewChat}
          className="btn-secondary text-xs"
        >
          <RefreshCw size={13} />
          New Chat
        </button>
      </div>

      {/* ── Empty State / Quick Prompts ──────────────────── */}
      {messages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center flex-1 gap-6"
        >
          <div className="text-center">
            <motion.div
              animate={{ boxShadow: ['0 0 20px rgba(99,102,241,0.4)', '0 0 40px rgba(99,102,241,0.7)', '0 0 20px rgba(99,102,241,0.4)'] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              <Bot size={36} className="text-white" />
            </motion.div>
            <h2 className="text-white font-bold text-xl mb-2">How can I help you today?</h2>
            <p className="text-slate-500 text-sm max-w-sm">Ask me anything about programming, get exercises, or plan your learning journey.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg w-full">
            {QUICK_PROMPTS.map((prompt) => (
              <motion.button
                key={prompt.text}
                whileHover={{ scale: 1.02, y: -2 }}
                onClick={() => sendMessage(prompt.text)}
                className="flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(99,102,241,0.2)' }}>
                  <prompt.icon size={14} className="text-indigo-400" />
                </div>
                <span className="text-slate-300 text-xs">{prompt.text}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Messages ──────────────────────────────────────── */}
      {messages.length > 0 && (
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                    <Bot size={14} className="text-white" />
                  </div>
                )}
                <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none text-slate-100">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                  <p className="text-[10px] mt-2 opacity-50">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1" style={{ background: 'rgba(99,102,241,0.2)' }}>
                    <User size={14} className="text-indigo-400" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Bot size={14} className="text-white" />
              </div>
              <TypingIndicator />
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* ── Input ─────────────────────────────────────────── */}
      <div className="mt-auto pt-4">
        <div
          className="flex items-end gap-3 p-3 rounded-2xl"
          style={{ background: 'rgba(15,15,40,0.9)', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <textarea
            id="chat-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask your AI mentor anything... (Enter to send, Shift+Enter for new line)"
            rows={1}
            className="flex-1 bg-transparent outline-none resize-none text-white text-sm placeholder-slate-600 max-h-32"
            style={{ lineHeight: '1.5' }}
          />
          <motion.button
            id="btn-send-message"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
            style={{
              background: input.trim() ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(99,102,241,0.2)',
              boxShadow: input.trim() ? '0 0 15px rgba(99,102,241,0.4)' : 'none',
            }}
          >
            <Send size={16} className="text-white" />
          </motion.button>
        </div>
        <p className="text-center text-slate-600 text-[10px] mt-2">
          AI mentor powered by GPT-4 · Context-aware learning assistance
        </p>
      </div>
    </div>
  );
}

