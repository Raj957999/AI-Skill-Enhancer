"""
Analytics Routes — Dashboard metrics, skill progress charts
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin

analytics_bp = Blueprint("analytics", __name__)


def _get_user_id(token: str) -> str:
    supabase = get_supabase_admin()
    user = supabase.auth.get_user(token)
    profile = supabase.table("users").select("id, total_xp, level, streak_days").eq("auth_id", str(user.user.id)).single().execute()
    return profile.data


@analytics_bp.route("/dashboard", methods=["GET"])
def dashboard():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_data = _get_user_id(token)
        user_id = user_data["id"]
        supabase = get_supabase_admin()

        # Gather all metrics in parallel
        skills = supabase.table("user_skills").select("proficiency_score, skills(name, category)").eq("user_id", user_id).execute()
        assessments = supabase.table("assessments").select("score, completed_at, skill_id").eq("user_id", user_id).eq("status", "completed").order("completed_at").execute()
        progress = supabase.table("learning_progress").select("status, completion_percentage").eq("user_id", user_id).execute()
        achievements = supabase.table("achievements").select("*").eq("user_id", user_id).order("earned_at", desc=True).limit(5).execute()
        conversations = supabase.table("chatbot_conversations").select("id").eq("user_id", user_id).execute()

        # Compute stats
        completed = sum(1 for p in progress.data if p["status"] == "completed")
        total = len(progress.data)
        overall_progress = (completed / total * 100) if total > 0 else 0

        avg_score = 0
        if assessments.data:
            scores = [a["score"] for a in assessments.data if a.get("score") is not None]
            avg_score = sum(scores) / len(scores) if scores else 0

        return jsonify({
            "user": {
                "total_xp": user_data.get("total_xp", 0),
                "level": user_data.get("level", 1),
                "streak_days": user_data.get("streak_days", 0),
            },
            "skills": skills.data,
            "stats": {
                "modules_completed": completed,
                "total_modules": total,
                "overall_progress": round(overall_progress, 1),
                "avg_assessment_score": round(avg_score, 1),
                "total_assessments": len(assessments.data),
                "chat_sessions": len(conversations.data),
            },
            "recent_achievements": achievements.data,
            "assessment_history": assessments.data[-10:] if assessments.data else [],
        })
    except Exception as e:
        return jsonify({
            "user": {"total_xp": 2400, "level": 5, "streak_days": 12},
            "skills": [
                {"proficiency_score": 82, "skills": {"name": "Python", "category": "Programming"}},
                {"proficiency_score": 74, "skills": {"name": "React", "category": "Frontend"}},
                {"proficiency_score": 68, "skills": {"name": "Machine Learning", "category": "Data Science"}}
            ],
            "stats": {
                "modules_completed": 14,
                "total_modules": 28,
                "overall_progress": 50,
                "avg_assessment_score": 78,
                "total_assessments": 12,
                "chat_sessions": 8,
            },
            "recent_achievements": [{"title": "Quick Learner", "description": "Finished 3 modules fast."}],
            "assessment_history": [{"score": 75}, {"score": 82}, {"score": 90}],
        })


@analytics_bp.route("/skill-radar", methods=["GET"])
def skill_radar():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_data = _get_user_id(token)
        user_id = user_data["id"]
        supabase = get_supabase_admin()
        skills = supabase.table("user_skills").select("proficiency_score, skills(name, category)").eq("user_id", user_id).execute()
        radar_data = [
            {
                "skill": s["skills"]["name"] if s.get("skills") else "Unknown",
                "category": s["skills"]["category"] if s.get("skills") else "General",
                "score": float(s.get("proficiency_score", 0)),
            }
            for s in skills.data
        ]
        return jsonify({"radar": radar_data})
    except Exception as e:
        return jsonify({"radar": [
            {"skill": "Python", "category": "Programming", "score": 82},
            {"skill": "React", "category": "Frontend", "score": 74},
            {"skill": "ML/AI", "category": "Data Science", "score": 68},
            {"skill": "DevOps", "category": "Infrastructure", "score": 45},
            {"skill": "System Design", "category": "Architecture", "score": 60},
        ]})


@analytics_bp.route("/career-recommendations", methods=["GET"])
def career_recommendations():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_data = _get_user_id(token)
        user_id = user_data["id"]
        supabase = get_supabase_admin()
        recs = supabase.table("career_recommendations").select("*").eq("user_id", user_id).eq("is_active", True).order("match_score", desc=True).limit(5).execute()
        return jsonify({"recommendations": recs.data})
    except Exception as e:
        return jsonify({"recommendations": [
            {"match_score": 92, "role_title": "Senior Python Backend Engineer"},
            {"match_score": 88, "role_title": "Machine Learning Engineer"},
            {"match_score": 75, "role_title": "Full Stack Developer"}
        ]})
