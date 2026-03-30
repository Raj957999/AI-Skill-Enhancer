"""
Learning Routes — Learning paths, modules, progress
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin
from services.learning_path_service import LearningPathService

learning_bp = Blueprint("learning", __name__)


def _get_user_id(token: str) -> str:
    supabase = get_supabase_admin()
    user = supabase.auth.get_user(token)
    profile = supabase.table("users").select("id").eq("auth_id", str(user.user.id)).single().execute()
    return profile.data["id"]


@learning_bp.route("/path", methods=["GET"])
def get_learning_path():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        paths = supabase.table("learning_paths").select("*").eq("user_id", user_id).eq("is_active", True).order("created_at", desc=True).execute()
        return jsonify({"paths": paths.data})
    except Exception as e:
        return jsonify({"error": str(e)}), 401


@learning_bp.route("/path/generate", methods=["POST"])
def generate_learning_path():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    goal = data.get("goal", "")
    target_role = data.get("target_role", "")

    user_id = "00000000-0000-0000-0000-000000000000"
    current_skills_data = []
    gaps_data = {}

    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        # Get user's current skills and gaps
        user_skills = supabase.table("user_skills").select("*, skills(*)").eq("user_id", user_id).execute()
        gaps_req = supabase.table("ai_feedback").select("skill_gaps, recommendations").eq("user_id", user_id).eq("feedback_type", "skill_analysis").order("created_at", desc=True).limit(1).execute()
        current_skills_data = user_skills.data
        if gaps_req.data:
            gaps_data = gaps_req.data[0]
    except Exception:
        pass  # Graceful database degradation

    try:
        service = LearningPathService()
        path = service.generate(
            user_id=user_id,
            goal=goal,
            target_role=target_role,
            current_skills=current_skills_data,
            skill_gaps=gaps_data,
        )
    except Exception as e:
        return jsonify({"error": f"AI Engine Failure: {str(e)}"}), 500

    try:
        # Store in DB
        supabase = get_supabase_admin()
        result = supabase.table("learning_paths").insert({
            "user_id": user_id,
            "title": path["title"],
            "description": path["description"],
            "goal": goal,
            "target_role": target_role,
            "modules": path.get("module_ids", []),
            "estimated_hours": path.get("estimated_hours", 40),
            "is_ai_generated": True,
        }).execute()
        return jsonify({"path": result.data[0] if result.data else path})
    except Exception:
        pass

    return jsonify({"path": path})


@learning_bp.route("/modules", methods=["GET"])
def list_modules():
    skill_id = request.args.get("skill_id")
    difficulty = request.args.get("difficulty")
    supabase = get_supabase_admin()
    query = supabase.table("learning_modules").select("*, skills(name, category)").eq("is_active", True)
    if skill_id:
        query = query.eq("skill_id", skill_id)
    if difficulty:
        query = query.eq("difficulty", difficulty)
    result = query.order("order_index").execute()
    return jsonify({"modules": result.data})


@learning_bp.route("/progress", methods=["GET"])
def get_progress():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        progress = supabase.table("learning_progress").select("*, learning_modules(title, duration_minutes)").eq("user_id", user_id).execute()
        return jsonify({"progress": progress.data})
    except Exception as e:
        return jsonify({"error": str(e)}), 401


@learning_bp.route("/progress/update", methods=["POST"])
def update_progress():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        supabase.table("learning_progress").upsert({
            "user_id": user_id,
            "module_id": data.get("module_id"),
            "status": data.get("status", "in_progress"),
            "completion_percentage": data.get("completion_percentage", 0),
            "time_spent_minutes": data.get("time_spent_minutes", 0),
            "progress_type": "module",
        }).execute()
        return jsonify({"message": "Progress updated"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@learning_bp.route("/challenges", methods=["GET"])
def list_challenges():
    skill_id = request.args.get("skill_id")
    difficulty = request.args.get("difficulty")
    supabase = get_supabase_admin()
    query = supabase.table("practice_challenges").select("*").eq("is_active", True)
    if skill_id:
        query = query.eq("skill_id", skill_id)
    if difficulty:
        query = query.eq("difficulty", difficulty)
    result = query.execute()
    return jsonify({"challenges": result.data})
