"""
Chatbot Routes — AI Mentor Chatbot with context memory
"""

import uuid
from flask import Blueprint, request, jsonify
from config import get_supabase_admin
from services.chatbot_service import ChatbotService

chatbot_bp = Blueprint("chatbot", __name__)


def _get_user_id(token: str) -> str:
    supabase = get_supabase_admin()
    user = supabase.auth.get_user(token)
    profile = supabase.table("users").select("id, full_name, career_goal, experience_level").eq("auth_id", str(user.user.id)).single().execute()
    return profile.data


@chatbot_bp.route("/message", methods=["POST"])
def send_message():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    message = data.get("message", "").strip()
    session_id = data.get("session_id") or str(uuid.uuid4())

    if not message:
        return jsonify({"error": "Message cannot be empty"}), 400

    user_id = "00000000-0000-0000-0000-000000000000"
    user_context = {"name": "Demo User", "career_goal": "", "level": "beginner"}
    messages_history = []

    try:
        user_profile = _get_user_id(token)
        user_id = user_profile["id"]
        user_context = {
            "name": user_profile.get("full_name", "Learner"),
            "career_goal": user_profile.get("career_goal", ""),
            "level": user_profile.get("experience_level", "beginner"),
        }
        supabase = get_supabase_admin()
        conv = supabase.table("chatbot_conversations").select("*").eq("user_id", user_id).eq("session_id", session_id).maybe_single().execute()
        if conv.data:
            messages_history = conv.data.get("messages", [])
    except Exception:
        pass  # Graceful database degradation

    try:
        # Call AI chatbot
        chatbot = ChatbotService()
        response = chatbot.chat(
            user_message=message,
            history=messages_history,
            user_context=user_context,
        )
    except Exception as e:
        return jsonify({"error": f"AI Engine Failure: {str(e)}"}), 500

    try:
        # Update messages
        messages_history.append({"role": "user", "content": message})
        messages_history.append({"role": "assistant", "content": response["reply"]})

        # Upsert conversation
        supabase = get_supabase_admin()
        supabase.table("chatbot_conversations").upsert({
            "user_id": user_id,
            "session_id": session_id,
            "messages": messages_history,
            "total_messages": len(messages_history),
            "is_active": True,
        }).execute()
    except Exception:
        pass  # Graceful database degradation

    return jsonify({
        "reply": response["reply"],
        "session_id": session_id,
        "suggestions": response.get("suggestions", []),
        "resources": response.get("resources", []),
    })


@chatbot_bp.route("/history", methods=["GET"])
def chat_history():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    session_id = request.args.get("session_id")
    try:
        user_profile = _get_user_id(token)
        user_id = user_profile["id"]
        supabase = get_supabase_admin()

        if session_id:
            result = supabase.table("chatbot_conversations").select("*").eq("user_id", user_id).eq("session_id", session_id).single().execute()
            return jsonify({"conversation": result.data})
        else:
            result = supabase.table("chatbot_conversations").select("id, session_id, title, total_messages, created_at, updated_at").eq("user_id", user_id).order("updated_at", desc=True).limit(20).execute()
            return jsonify({"conversations": result.data})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@chatbot_bp.route("/sessions", methods=["POST"])
def new_session():
    return jsonify({"session_id": str(uuid.uuid4())})
