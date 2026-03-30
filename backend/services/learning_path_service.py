"""
Learning Path Service — AI-generated personalized learning roadmaps
"""

import os
from openai import OpenAI
from config import OPENAI_API_KEY


class LearningPathService:
    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
        self.model = "gpt-4o-mini"

    def generate(self, user_id: str, goal: str, target_role: str, current_skills: list, skill_gaps: dict) -> dict:
        """Generate a personalized AI learning path."""

        skills_text = ""
        if current_skills:
            skills_text = "\n".join([f"- {s.get('skills', {}).get('name', 'Unknown')}: {s.get('proficiency_score', 0)}%" for s in current_skills[:10]])

        gaps_text = ""
        if skill_gaps and skill_gaps.get("skill_gaps"):
            gaps_text = str(skill_gaps["skill_gaps"])

        prompt = f"""Generate a detailed, personalized learning path for:

Goal: {goal or "Become a better developer"}
Target Role: {target_role or "Full Stack Developer"}

Current Skills:
{skills_text or "No prior skills recorded"}

Skill Gaps Detected:
{gaps_text or "No specific gaps analyzed yet"}

Create a structured learning path with:
1. A compelling title
2. Clear description
3. Ordered learning phases (each with modules)
4. Estimated total time

Respond in JSON:
{{
  "title": "path title",
  "description": "path description",
  "estimated_hours": 80,
  "phases": [
    {{
      "phase_number": 1,
      "phase_title": "Foundation",
      "duration_weeks": 2,
      "modules": [
        {{"title": "module title", "type": "video|article|coding", "duration_hours": 4, "description": "desc"}}
      ]
    }}
  ],
  "success_criteria": ["criterion1", "criterion2"],
  "career_outcomes": ["job1", "job2"]
}}"""

        try:
            if self.client:
                import json
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"},
                )
                return json.loads(response.choices[0].message.content)
            else:
                return self._mock_path(goal, target_role)
        except Exception:
            return self._mock_path(goal, target_role)

    def _mock_path(self, goal: str, target_role: str) -> dict:
        return {
            "title": f"Personalized Path to {target_role or 'Full Stack Developer'}",
            "description": f"A comprehensive AI-curated learning journey tailored specifically for your current skills and {goal or 'career advancement goals'}.",
            "estimated_hours": 120,
            "module_ids": [],
            "phases": [
                {
                    "phase_number": 1,
                    "phase_title": "Core Foundations",
                    "duration_weeks": 3,
                    "modules": [
                        {"title": "Data Structures & Algorithms", "type": "interactive", "duration_hours": 20, "description": "Master fundamental CS concepts"},
                        {"title": "Version Control with Git", "type": "coding", "duration_hours": 8, "description": "Professional Git workflows"},
                    ],
                },
                {
                    "phase_number": 2,
                    "phase_title": "Specialization",
                    "duration_weeks": 4,
                    "modules": [
                        {"title": "System Design Fundamentals", "type": "video", "duration_hours": 25, "description": "Design scalable systems"},
                        {"title": "Database Design & SQL", "type": "coding", "duration_hours": 15, "description": "Advanced database patterns"},
                    ],
                },
                {
                    "phase_number": 3,
                    "phase_title": "Advanced & Production",
                    "duration_weeks": 4,
                    "modules": [
                        {"title": "Cloud & DevOps", "type": "project", "duration_hours": 30, "description": "AWS/GCP + CI/CD pipelines"},
                        {"title": "Capstone Project", "type": "project", "duration_hours": 22, "description": "Build a real-world application"},
                    ],
                },
            ],
            "success_criteria": [
                "Complete all 3 phases with 80%+ assessment scores",
                "Build and deploy 2 production-ready projects",
                "Achieve advanced proficiency in target skills",
            ],
            "career_outcomes": [target_role or "Full Stack Developer", "Senior Developer", "Tech Lead"],
        }
