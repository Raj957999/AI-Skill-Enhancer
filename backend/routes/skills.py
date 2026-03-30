"""
Skills Routes — Skill analysis, gaps, assessments
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin
from services.skill_analyzer import SkillAnalyzerService

skills_bp = Blueprint("skills", __name__)


def _get_user_id(token: str) -> str:
    supabase = get_supabase_admin()
    user = supabase.auth.get_user(token)
    profile = supabase.table("users").select("id").eq("auth_id", str(user.user.id)).single().execute()
    return profile.data["id"]


@skills_bp.route("/list", methods=["GET"])
def list_skills():
    supabase = get_supabase_admin()
    category = request.args.get("category")
    query = supabase.table("skills").select("*").eq("is_active", True)
    if category:
        query = query.eq("category", category)
    result = query.execute()
    return jsonify({"skills": result.data})


@skills_bp.route("/my-skills", methods=["GET"])
def my_skills():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        result = supabase.table("user_skills").select("*, skills(*)").eq("user_id", user_id).execute()
        return jsonify({"skills": result.data})
    except Exception as e:
        return jsonify({"error": str(e)}), 401


@skills_bp.route("/analyze", methods=["POST"])
def analyze_skills():
    """Trigger AI-powered skill analysis for the user."""
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()

    user_id = "00000000-0000-0000-0000-000000000000"
    assessment_history = []
    current_skills_data = []

    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        assessments = supabase.table("assessments").select("*").eq("user_id", user_id).eq("status", "completed").execute()
        user_skills = supabase.table("user_skills").select("*, skills(*)").eq("user_id", user_id).execute()
        assessment_history = assessments.data
        current_skills_data = user_skills.data
    except Exception:
        pass  # Graceful database degradation

    try:
        analyzer = SkillAnalyzerService()
        analysis = analyzer.analyze(
            user_id=user_id,
            assessments=assessment_history,
            current_skills=current_skills_data,
            context=data.get("context", ""),
        )
    except Exception as e:
        return jsonify({"error": f"AI Engine Failure: {str(e)}"}), 500

    try:
        supabase = get_supabase_admin()
        supabase.table("ai_feedback").insert({
            "user_id": user_id,
            "feedback_type": "skill_analysis",
            "ai_response": analysis["summary"],
            "skill_gaps": analysis["skill_gaps"],
            "recommendations": analysis["recommendations"],
            "model_used": analysis.get("model_used", "gpt-4"),
        }).execute()
    except Exception:
        pass # Graceful database degradation

    return jsonify({"analysis": analysis})


@skills_bp.route("/gaps", methods=["GET"])
def skill_gaps():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        feedback = (
            supabase.table("ai_feedback")
            .select("*")
            .eq("user_id", user_id)
            .eq("feedback_type", "skill_analysis")
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        if feedback.data:
            return jsonify({"gaps": feedback.data[0].get("skill_gaps", []), "recommendations": feedback.data[0].get("recommendations", [])})
        return jsonify({"gaps": [], "recommendations": []})
    except Exception as e:
        return jsonify({"error": str(e)}), 401


@skills_bp.route("/update", methods=["POST"])
def update_skill():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    skill_id = data.get("skill_id")
    proficiency_score = data.get("proficiency_score", 0)

    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        supabase.table("user_skills").upsert({
            "user_id": user_id,
            "skill_id": skill_id,
            "proficiency_score": proficiency_score,
        }).execute()
        return jsonify({"message": "Skill updated"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
