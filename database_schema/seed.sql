-- ============================================================
-- AI SKILL ENHANCER — Seed Data
-- Run after schema.sql to populate initial data
-- ============================================================

-- ── Skills Seed Data ──────────────────────────────────────
INSERT INTO public.skills (name, category, subcategory, description, icon, color) VALUES
  ('Python', 'Programming', 'Backend', 'General-purpose programming language for web, data science and AI', '🐍', '#3b82f6'),
  ('JavaScript', 'Programming', 'Frontend/Backend', 'The language of the web — powers both frontend and Node.js backend', '🟨', '#eab308'),
  ('TypeScript', 'Programming', 'Frontend/Backend', 'Strongly typed superset of JavaScript', '🔷', '#3b82f6'),
  ('React', 'Frontend', 'UI Framework', 'Component-based UI library for building web applications', '⚛️', '#06b6d4'),
  ('Node.js', 'Backend', 'Runtime', 'JavaScript runtime for server-side development', '🟢', '#22c55e'),
  ('Django', 'Backend', 'Framework', 'High-level Python web framework', '🎸', '#10b981'),
  ('Flask', 'Backend', 'Framework', 'Lightweight Python web microframework', '🍶', '#6366f1'),
  ('PostgreSQL', 'Database', 'Relational', 'Advanced open-source relational database', '🐘', '#3b82f6'),
  ('MongoDB', 'Database', 'NoSQL', 'Document-oriented NoSQL database', '🍃', '#22c55e'),
  ('Machine Learning', 'AI/ML', 'Core ML', 'Supervised and unsupervised learning algorithms', '🤖', '#8b5cf6'),
  ('Deep Learning', 'AI/ML', 'Neural Networks', 'Neural network architectures and training', '🧠', '#a855f7'),
  ('System Design', 'Architecture', 'Engineering', 'Designing scalable distributed systems', '🏗️', '#f59e0b'),
  ('Docker', 'DevOps', 'Containers', 'Platform for developing and running containers', '🐳', '#0ea5e9'),
  ('Kubernetes', 'DevOps', 'Orchestration', 'Container orchestration at scale', '☸️', '#06b6d4'),
  ('AWS', 'Cloud', 'Infrastructure', 'Amazon Web Services cloud platform', '☁️', '#f59e0b'),
  ('Git', 'Tools', 'Version Control', 'Distributed version control system', '🌿', '#f97316'),
  ('SQL', 'Database', 'Query Language', 'Structured Query Language for relational databases', '📊', '#6366f1'),
  ('REST API Design', 'Backend', 'API', 'Designing RESTful web service APIs', '🔌', '#8b5cf6'),
  ('Data Structures', 'CS Fundamentals', 'Algorithms', 'Core computer science data structures', '🗂️', '#06b6d4'),
  ('Algorithms', 'CS Fundamentals', 'Problem Solving', 'Algorithm design and complexity analysis', '🧩', '#ec4899')
ON CONFLICT DO NOTHING;

-- ── Sample Learning Modules ───────────────────────────────
INSERT INTO public.learning_modules (skill_id, title, description, difficulty, module_type, duration_minutes, xp_reward, order_index, tags) 
SELECT 
  s.id,
  'Introduction to ' || s.name,
  'Comprehensive introduction to ' || s.name || ' covering core concepts and hands-on exercises.',
  'beginner',
  'interactive',
  120,
  150,
  1,
  ARRAY['beginner', 'fundamentals']
FROM public.skills s
ON CONFLICT DO NOTHING;

INSERT INTO public.learning_modules (skill_id, title, description, difficulty, module_type, duration_minutes, xp_reward, order_index, tags)
SELECT
  s.id,
  'Advanced ' || s.name || ' Patterns',
  'Deep dive into advanced ' || s.name || ' concepts used in production systems.',
  'advanced',
  'project',
  240,
  400,
  2,
  ARRAY['advanced', 'production', 'patterns']
FROM public.skills s
ON CONFLICT DO NOTHING;

-- ── Sample Practice Challenges ────────────────────────────
INSERT INTO public.practice_challenges (skill_id, title, description, problem_statement, difficulty, challenge_type, time_limit_minutes, xp_reward, tags)
VALUES
  (
    (SELECT id FROM public.skills WHERE name = 'Python' LIMIT 1),
    'Implement a LRU Cache',
    'Build a Least Recently Used cache with O(1) get and put operations.',
    'Design a data structure that follows the LRU cache eviction policy. Implement get(key) and put(key, value) operations, both in O(1) time complexity.',
    'medium',
    'coding',
    45,
    200,
    ARRAY['cache', 'linked-list', 'hashmap']
  ),
  (
    (SELECT id FROM public.skills WHERE name = 'System Design' LIMIT 1),
    'Design a URL Shortener',
    'Design a scalable URL shortening service like bit.ly.',
    'Design a system that can shorten URLs and redirect users. Consider scalability, availability, and database design. The system should handle 100M URLs and 10B redirects per day.',
    'hard',
    'design',
    90,
    400,
    ARRAY['system-design', 'scalability', 'databases']
  ),
  (
    (SELECT id FROM public.skills WHERE name = 'Machine Learning' LIMIT 1),
    'Debug the ML Pipeline',
    'Given a broken ML training script, identify and fix the 5 bugs.',
    'The provided Python script has 5 intentional bugs affecting data preprocessing, model training, and evaluation. Find and fix all bugs to achieve > 85% accuracy.',
    'hard',
    'debugging',
    60,
    300,
    ARRAY['debugging', 'scikit-learn', 'data-preprocessing']
  ),
  (
    (SELECT id FROM public.skills WHERE name = 'Algorithms' LIMIT 1),
    'Graph Shortest Path',
    'Find the shortest path in a weighted directed graph.',
    'Implement Dijkstra''s algorithm to find the shortest path between two nodes in a weighted directed graph. Handle disconnected graphs and negative edge detection.',
    'medium',
    'coding',
    45,
    175,
    ARRAY['graphs', 'dijkstra', 'dynamic-programming']
  )
ON CONFLICT DO NOTHING;

-- ── Function: Increment XP ────────────────────────────────
CREATE OR REPLACE FUNCTION increment_user_xp(user_id_input UUID, xp_amount INTEGER)
RETURNS void AS $$
DECLARE
  current_xp INTEGER;
  current_level INTEGER;
  new_level INTEGER;
BEGIN
  SELECT total_xp, level INTO current_xp, current_level 
  FROM public.users WHERE id = user_id_input;
  
  -- Add XP
  UPDATE public.users 
  SET total_xp = current_xp + xp_amount
  WHERE id = user_id_input;
  
  -- Calculate new level (every 500 XP = 1 level)
  new_level := GREATEST(1, (current_xp + xp_amount) / 500);
  
  IF new_level > current_level THEN
    UPDATE public.users SET level = new_level WHERE id = user_id_input;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
