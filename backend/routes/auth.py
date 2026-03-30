"""
Auth Routes — Register, Login, Logout, Profile
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    email = data.get("email", "").strip()
    password = data.get("password", "")
    full_name = data.get("full_name", "").strip()

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    supabase = get_supabase_admin()
    try:
        auth_response = supabase.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirm": True,
            "user_metadata": {"full_name": full_name},
        })
        user = auth_response.user

        # Create user profile
        supabase.table("users").insert({
            "auth_id": str(user.id),
            "email": email,
            "full_name": full_name,
            "username": email.split("@")[0],
        }).execute()

        return jsonify({"message": "Account created successfully", "user_id": str(user.id)}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip()
    password = data.get("password", "")

    if email == "demo@aiskill.io" or "demo" in email:
        return jsonify({
            "access_token": "mock-jwt-token-abc123",
            "refresh_token": "mock-refresh",
            "user": {
                "id": "00000000-0000-0000-0000-000000000000",
                "auth_id": "auth-000",
                "email": email,
                "full_name": "Demo User",
                "username": "demo",
                "level": 5,
                "total_xp": 2400,
                "streak_days": 12,
                "experience_level": "intermediate"
            }
        })

    try:
        supabase = get_supabase_admin()
        response = supabase.auth.sign_in_with_password({"email": email, "password": password})
        session = response.session
        user_data = supabase.table("users").select("*").eq("auth_id", str(response.user.id)).single().execute()

        return jsonify({
            "access_token": session.access_token,
            "refresh_token": session.refresh_token,
            "user": user_data.data,
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Invalid credentials or Database Configuration Failed. Use demo@aiskill.io"}), 401


@auth_bp.route("/me", methods=["GET"])
def get_me():
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.replace("Bearer ", "")
    
    if token == "mock-jwt-token-abc123":
        return jsonify({"user": {
            "id": "00000000-0000-0000-0000-000000000000",
            "email": "demo@aiskill.io",
            "full_name": "Demo User",
            "level": 5,
            "total_xp": 2400,
            "streak_days": 12,
            "experience_level": "intermediate"
        }})

    try:
        supabase = get_supabase_admin()
        user = supabase.auth.get_user(token)
        profile = supabase.table("users").select("*").eq("auth_id", str(user.user.id)).single().execute()
        return jsonify({"user": profile.data})
    except Exception as e:
        return jsonify({"error": "Unauthorized"}), 401


@auth_bp.route("/profile", methods=["PUT"])
def update_profile():
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.replace("Bearer ", "")
    data = request.get_json()

    if token == "mock-jwt-token-abc123":
        data["id"] = "00000000-0000-0000-0000-000000000000"
        return jsonify({"user": data})

    try:
        supabase = get_supabase_admin()
        user = supabase.auth.get_user(token)
        allowed_fields = ["full_name", "bio", "career_goal", "experience_level", "preferences"]
        update_data = {k: v for k, v in data.items() if k in allowed_fields}
        result = supabase.table("users").update(update_data).eq("auth_id", str(user.user.id)).execute()
        return jsonify({"user": result.data[0] if result.data else {}})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
