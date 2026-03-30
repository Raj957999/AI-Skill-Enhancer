"""
Skill Analyzer Service — AI-powered skill assessment and gap detection
"""

import os
from typing import Any
from openai import OpenAI
from config import OPENAI_API_KEY


class SkillAnalyzerService:
    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
        self.model = "gpt-4o-mini"

    def analyze(self, user_id: str, assessments: list, current_skills: list, context: str = "") -> dict:
        """Analyze skill proficiency and detect knowledge gaps."""

        skill_summary = self._build_skill_summary(current_skills)
        assessment_summary = self._build_assessment_summary(assessments)

        prompt = f"""You are an expert skill assessment AI. Analyze the user's skills and provide detailed insights.

Current Skills & Proficiency:
{skill_summary}

Recent Assessment Results:
{assessment_summary}

Additional Context: {context or "None provided"}

Please provide:
1. An overall skill level assessment
2. Top 3-5 skill gaps to address
3. Specific learning recommendations
4. Estimated time to reach next level

Respond in JSON format:
{{
  "overall_level": "beginner|intermediate|advanced|expert",
  "summary": "Overall skill analysis text",
  "skill_gaps": [
    {{"skill": "skill name", "gap": "description of gap", "priority": "high|medium|low"}}
  ],
  "recommendations": [
    {{"action": "recommendation text", "reason": "why this helps", "time_estimate": "X hours"}}
  ],
  "strengths": ["strength1", "strength2"],
  "next_milestone": "description of next achievement"
}}"""

        try:
            if self.client:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"},
                )
                import json
                result = json.loads(response.choices[0].message.content)
                result["model_used"] = self.model
                return result
            else:
                return self._mock_analysis(current_skills)
        except Exception as e:
            return self._mock_analysis(current_skills)

    def _build_skill_summary(self, skills: list) -> str:
        if not skills:
            return "No skills assessed yet."
        lines = []
        for s in skills:
            skill_name = s.get("skills", {}).get("name", "Unknown") if isinstance(s.get("skills"), dict) else "Unknown"
            score = s.get("proficiency_score", 0)
            lines.append(f"- {skill_name}: {score}%")
        return "\n".join(lines)

    def _build_assessment_summary(self, assessments: list) -> str:
        if not assessments:
            return "No assessments completed yet."
        lines = []
        for a in assessments[-5:]:
            lines.append(f"- {a.get('title', 'Assessment')}: {a.get('score', 0)}/{a.get('max_score', 100)}")
        return "\n".join(lines)

    def _mock_analysis(self, current_skills: list) -> dict:
        return {
            "overall_level": "intermediate",
            "summary": "Based on your current skills and assessment history, you are at an intermediate level. You have solid foundational knowledge with room to grow in advanced topics.",
            "skill_gaps": [
                {"skill": "System Design", "gap": "Limited exposure to large-scale distributed systems", "priority": "high"},
                {"skill": "Machine Learning", "gap": "Need more hands-on model training experience", "priority": "high"},
                {"skill": "Cloud Infrastructure", "gap": "AWS/GCP certifications not yet achieved", "priority": "medium"},
            ],
            "recommendations": [
                {"action": "Complete a system design course", "reason": "Critical for senior engineering roles", "time_estimate": "40 hours"},
                {"action": "Build 2 ML projects from scratch", "reason": "Practical experience is essential", "time_estimate": "60 hours"},
            ],
            "strengths": ["Problem solving", "Code quality", "Communication"],
            "next_milestone": "Reach advanced level by completing 3 more modules",
            "model_used": "mock",
        }
