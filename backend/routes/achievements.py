"""
Achievements Routes — Gamification badges & XP
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin

achievements_bp = Blueprint("achievements", __name__)

ACHIEVEMENT_DEFINITIONS = {
    "first_assessment": {"title": "Assessment Pioneer", "description": "Complete your first skill assessment", "icon": "🎯", "xp_reward": 100, "rarity": "common"},
    "skill_master": {"title": "Skill Master", "description": "Reach 90% proficiency in any skill", "icon": "⭐", "xp_reward": 500, "rarity": "epic"},
    "week_streak": {"title": "Week Warrior", "description": "Maintain a 7-day learning streak", "icon": "🔥", "xp_reward": 200, "rarity": "rare"},
    "chat_explorer": {"title": "AI Companion", "description": "Send your first message to the AI mentor", "icon": "🤖", "xp_reward": 50, "rarity": "common"},
    "path_completer": {"title": "Path Finisher", "description": "Complete an entire learning path", "icon": "🏆", "xp_reward": 1000, "rarity": "legendary"},
    "level_5": {"title": "Rising Star", "description": "Reach level 5", "icon": "🌟", "xp_reward": 300, "rarity": "rare"},
    "challenge_king": {"title": "Challenge Accepted", "description": "Complete 10 practice challenges", "icon": "⚔️", "xp_reward": 400, "rarity": "epic"},
}


def _get_user_id(token: str) -> str:
    supabase = get_supabase_admin()
    user = supabase.auth.get_user(token)
    profile = supabase.table("users").select("id").eq("auth_id", str(user.user.id)).single().execute()
    return profile.data["id"]


@achievements_bp.route("/list", methods=["GET"])
def list_achievements():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    try:
        user_id = _get_user_id(token)
        supabase = get_supabase_admin()
        earned = supabase.table("achievements").select("*").eq("user_id", user_id).execute()
        earned_keys = {a["achievement_key"] for a in earned.data}

        all_achievements = [
            {
                "key": key,
                "title": defn["title"],
                "description": defn["description"],
                "icon": defn["icon"],
                "xp_reward": defn["xp_reward"],
                "rarity": defn["rarity"],
                "earned": key in earned_keys,
                "earned_at": next((a["earned_at"] for a in earned.data if a["achievement_key"] == key), None),
            }
            for key, defn in ACHIEVEMENT_DEFINITIONS.items()
        ]
        return jsonify({"achievements": all_achievements, "earned_count": len(earned_keys), "total_count": len(ACHIEVEMENT_DEFINITIONS)})
    except Exception as e:
        return jsonify({"error": str(e)}), 401


@achievements_bp.route("/award", methods=["POST"])
def award_achievement():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    achievement_key = data.get("achievement_key")

    if achievement_key not in ACHIEVEMENT_DEFINITIONS:
        return jsonify({"error": "Unknown achievement"}), 400

    try:
        user_id = _get_user_id(token)
        defn = ACHIEVEMENT_DEFINITIONS[achievement_key]
        supabase = get_supabase_admin()

        supabase.table("achievements").upsert({
            "user_id": user_id,
            "achievement_key": achievement_key,
            "achievement_type": "auto",
            "title": defn["title"],
            "description": defn["description"],
            "icon": defn["icon"],
            "xp_reward": defn["xp_reward"],
            "rarity": defn["rarity"],
            "badge_color": "#6366f1",
        }).execute()

        # Add XP to user
        supabase.rpc("increment_user_xp", {"user_id_input": user_id, "xp_amount": defn["xp_reward"]}).execute()

        return jsonify({"message": "Achievement awarded!", "achievement": defn})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
