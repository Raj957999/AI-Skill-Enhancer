"""
Chatbot Service — AI Mentor with LangChain context memory
"""

import os
from openai import OpenAI
from config import OPENAI_API_KEY


class ChatbotService:
    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
        self.model = "gpt-4o-mini"
        self.system_prompt = """You are an expert AI learning mentor for the AI Skill Enhancer platform. Your role is to:

1. Answer technical learning questions clearly and thoroughly
2. Explain complex concepts in simple, understandable terms
3. Generate relevant coding exercises and challenges
4. Review and provide feedback on user answers
5. Suggest specific learning resources (courses, articles, books)
6. Motivate and encourage learners
7. Create personalized study plans when asked

Always be encouraging, precise, and educational. Format code examples in markdown code blocks.
When suggesting exercises, make them practical and relevant to real-world use cases.
Keep context from previous messages to provide continuous, coherent mentorship."""

    def chat(self, user_message: str, history: list, user_context: dict) -> dict:
        """Send a message to the AI mentor and get a response."""

        context_info = f"""
User Profile:
- Name: {user_context.get('name', 'Learner')}
- Career Goal: {user_context.get('career_goal', 'Not specified')}
- Current Level: {user_context.get('level', 'beginner')}
"""
        messages = [
            {"role": "system", "content": self.system_prompt + context_info},
        ]

        # Add conversation history (last 10 messages)
        for msg in history[-10:]:
            messages.append({"role": msg["role"], "content": msg["content"]})

        messages.append({"role": "user", "content": user_message})

        try:
            if self.client:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.7,
                    max_tokens=2000,
                )
                reply = response.choices[0].message.content
                suggestions = self._extract_suggestions(user_message)
                resources = self._extract_resources(user_message)
            else:
                reply = self._mock_response(user_message)
                suggestions = ["Tell me more about this topic", "Can you give me an exercise?", "What should I learn next?"]
                resources = []

            return {
                "reply": reply,
                "suggestions": suggestions,
                "resources": resources,
            }
        except Exception as e:
            return {
                "reply": self._mock_response(user_message),
                "suggestions": ["Tell me more", "Show me an example", "What's next?"],
                "resources": [],
            }

    def _extract_suggestions(self, user_message: str) -> list:
        """Generate follow-up question suggestions based on context."""
        base_suggestions = [
            "Can you give me a practice exercise?",
            "Explain this with a real-world example",
            "What should I learn next?",
            "How does this apply in industry?",
        ]
        return base_suggestions[:3]

    def _extract_resources(self, message: str) -> list:
        """Suggest learning resources based on topic."""
        return []

    def _mock_response(self, message: str) -> str:
        msg_lower = message.lower()
        if "python" in msg_lower:
            return """Great question about Python! 🐍

Python is one of the most versatile programming languages. Here's what you need to know:

**Key concepts:**
- Dynamic typing and duck typing
- List comprehensions and generators
- Decorators and context managers
- Async/await for concurrent programming

**Practice Exercise:**
```python
# Try building a simple data processor
def process_data(items: list) -> dict:
    return {
        'total': len(items),
        'even': [x for x in items if x % 2 == 0],
        'odd': [x for x in items if x % 2 != 0],
        'sum': sum(items)
    }

result = process_data([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
print(result)
```

**Next Steps:** Focus on mastering Python's standard library and then explore frameworks like Flask or FastAPI for backend development. What specific area would you like to dive into?"""
        elif any(kw in msg_lower for kw in ["machine learning", "ml", "ai"]):
            return """Excellent interest in Machine Learning! 🤖

Here's a structured learning path for ML:

**Foundations (Week 1-2):**
- Linear Algebra & Statistics basics
- Python with NumPy and Pandas
- Data visualization with Matplotlib

**Core ML (Week 3-6):**
- Supervised Learning (Regression, Classification)
- Unsupervised Learning (Clustering, Dimensionality Reduction)
- Model evaluation and validation

**Deep Learning (Week 7-12):**
- Neural Networks fundamentals
- PyTorch or TensorFlow
- CNNs, RNNs, Transformers

**Quick Exercise:**
```python
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import make_classification

X, y = make_classification(n_samples=1000, n_features=10, random_state=42)
model = LogisticRegression()
model.fit(X, y)
print(f"Model Accuracy: {model.score(X, y):.2%}")
```

Would you like me to create a personalized 30-day study plan for you?"""
        else:
            return f"""Thank you for your question! 🎓

I'm your AI learning mentor, and I'm here to help you master any technical skill.

Based on your question, here are my recommendations:

1. **Start with fundamentals** — Build a strong foundation before advancing
2. **Practice daily** — Consistent practice (even 30 min/day) compounds significantly
3. **Build projects** — Apply your learning to real-world projects immediately
4. **Join communities** — Engage with fellow learners on GitHub, Discord, etc.

**Your 3-Step Action Plan:**
- Day 1-7: Complete the beginner module for this topic
- Day 8-14: Build a mini project applying what you learned
- Day 15-21: Take an assessment to measure your progress

Keep going — you're making great progress! 💪 What specific topic would you like to explore deeper?"""
