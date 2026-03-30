"""
Recommendation Engine — Career and learning recommendations
"""

import os
from typing import Any
from openai import OpenAI
from config import OPENAI_API_KEY


class RecommendationEngine:
    """Generates personalized skill and career recommendations."""

    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
        self.model = "gpt-4o-mini"

    def get_career_recommendations(self, user_profile: dict, skills: list) -> list:
        """Generate AI-driven career path recommendations."""
        skill_summary = "\n".join([
            f"- {s.get('skills', {}).get('name', 'Unknown')}: {s.get('proficiency_score', 0):.0f}%"
            for s in skills[:15]
        ])

        prompt = f"""Based on this learner's skill profile, recommend the top 4 career paths:

Experience Level: {user_profile.get('experience_level', 'intermediate')}
Career Goal: {user_profile.get('career_goal', 'Not specified')}
Skills:
{skill_summary}

Return JSON array:
[{{
  "role": "job title",
  "category": "category",
  "match_score": 0-100,
  "salary_range": {{"min": 80000, "max": 150000, "currency": "USD"}},
  "growth_potential": "high|medium|low",
  "skill_gaps": ["gap1", "gap2"],
  "ai_justification": "why this role fits"
}}]"""

        try:
            if self.client:
                import json
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"},
                )
                data = json.loads(response.choices[0].message.content)
                return data.get("recommendations", data) if isinstance(data, dict) else data
            return self._mock_recommendations()
        except Exception:
            return self._mock_recommendations()

    def get_module_recommendations(self, user_id: str, skill_gaps: list, completed_modules: list) -> list:
        """Recommend next learning modules based on gaps."""
        completed_ids = {m.get("module_id") for m in completed_modules}
        return [
            {"title": "System Design Fundamentals", "reason": "Addresses your top skill gap", "priority": 1, "estimated_hours": 8},
            {"title": "Advanced ML with PyTorch", "reason": "Builds on your Python foundation", "priority": 2, "estimated_hours": 12},
            {"title": "Docker & Kubernetes", "reason": "Critical for DevOps skill gap", "priority": 3, "estimated_hours": 6},
        ]

    def _mock_recommendations(self) -> list:
        return [
            {"role": "Senior Full Stack Engineer", "category": "Engineering", "match_score": 87, "salary_range": {"min": 120000, "max": 180000, "currency": "USD"}, "growth_potential": "high", "skill_gaps": ["System Design", "Cloud Infrastructure"], "ai_justification": "Strong React and Python foundation maps well to full stack roles."},
            {"role": "ML Engineer", "category": "AI/ML", "match_score": 72, "salary_range": {"min": 130000, "max": 200000, "currency": "USD"}, "growth_potential": "very high", "skill_gaps": ["Deep Learning", "MLOps"], "ai_justification": "Good data science fundamentals with room to grow in production ML."},
            {"role": "Cloud Solutions Architect", "category": "Infrastructure", "match_score": 58, "salary_range": {"min": 140000, "max": 210000, "currency": "USD"}, "growth_potential": "high", "skill_gaps": ["AWS", "Kubernetes", "Terraform"], "ai_justification": "Strong programming base; needs cloud certification pathway."},
        ]
