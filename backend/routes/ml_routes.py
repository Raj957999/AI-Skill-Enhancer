"""
ML Routes — Trigger retraining, model status
"""

from flask import Blueprint, request, jsonify
from config import get_supabase_admin

ml_bp = Blueprint("ml", __name__)


@ml_bp.route("/status", methods=["GET"])
def ml_status():
    """Return current ML pipeline status."""
    return jsonify({
        "status": "ready",
        "model_version": "1.0.0",
        "last_trained": "2026-03-01T00:00:00Z",
        "accuracy": 0.87,
        "pipeline_stages": ["data_collection", "preprocessing", "training", "evaluation", "deployment"],
    })


@ml_bp.route("/retrain", methods=["POST"])
def trigger_retrain():
    """Trigger a manual ML pipeline retraining (admin only)."""
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    supabase = get_supabase_admin()
    try:
        user = supabase.auth.get_user(token)
        profile = supabase.table("users").select("role").eq("auth_id", str(user.user.id)).single().execute()
        if profile.data.get("role") != "admin":
            return jsonify({"error": "Admin access required"}), 403

        # In production this would enqueue a Celery task
        return jsonify({"message": "Retraining pipeline triggered", "job_id": "ml-job-001", "estimated_minutes": 30})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@ml_bp.route("/generate-assessment", methods=["POST"])
def generate_assessment():
    """Generate an AI-powered assessment for a skill."""
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.get_json()
    skill_id = data.get("skill_id")
    difficulty = data.get("difficulty", "intermediate")

    supabase = get_supabase_admin()
    try:
        skill = supabase.table("skills").select("*").eq("id", skill_id).single().execute()
        skill_name = skill.data.get("name", "General") if skill.data else "General"

        # In real system: call OpenAI/Gemini to generate questions
        sample_questions = [
            {
                "id": 1,
                "question": f"What is the primary purpose of {skill_name}?",
                "type": "multiple_choice",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct": 0,
                "explanation": "Explanation here",
            },
            {
                "id": 2,
                "question": f"Describe a real-world use case of {skill_name}.",
                "type": "text",
                "correct": None,
                "explanation": "",
            },
        ]

        return jsonify({
            "assessment": {
                "skill_id": skill_id,
                "skill_name": skill_name,
                "difficulty": difficulty,
                "questions": sample_questions,
                "time_limit_minutes": 20,
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


import os
import json
import tempfile
import google.generativeai as genai
from config import GEMINI_API_KEY

@ml_bp.route("/analyze-intro", methods=["POST"])
def analyze_intro():
    if "video" not in request.files:
        return jsonify({"error": "No video file provided"}), 400

    video_file = request.files["video"]
    if video_file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        # Save temp file
        temp_dir = tempfile.mkdtemp()
        ext = os.path.splitext(video_file.filename)[1] or ".webm"
        file_path = os.path.join(temp_dir, f"intro{ext}")
        video_file.save(file_path)

        if not GEMINI_API_KEY:
            # Fallback if no key is provided
            return jsonify({
                "profile": {
                    "bio": "I'm a passionate learner eager to dive into AI and Software Engineering.",
                    "career_goal": "Full Stack Engineer",
                    "experience_level": "beginner",
                    "full_name": "Demo User"
                }
            })

        genai.configure(api_key=GEMINI_API_KEY)
        # Upload the video to Gemini
        uploaded_video = genai.upload_file(path=file_path)

        # Wait for processing if needed (Gemini video processing takes a moment)
        import time
        while uploaded_video.state.name == "PROCESSING":
            time.sleep(2)
            uploaded_video = genai.get_file(uploaded_video.name)

        if uploaded_video.state.name == "FAILED":
            raise ValueError("Video processing failed in Gemini")

        # Prompt the model to extract JSON
        model = genai.GenerativeModel(model_name="models/gemini-1.5-flash")
        prompt = """
        Watch and listen to this user introduction video. Extract the following details about the user and return STRICTLY a raw JSON object (not markdown, just the JSON string).
        Required fields:
        - full_name (string, exact name if mentioned, else "New Learner")
        - bio (string, summarize their background in 2 sentences)
        - career_goal (string, their professional aspiration)
        - experience_level (string, one of: beginner, intermediate, advanced)
        
        Example JSON:
        {
          "full_name": "John Doe",
          "bio": "Software developer with 2 years of experience. Looking to grow in backend.",
          "career_goal": "Senior Backend Engineer",
          "experience_level": "intermediate"
        }
        """

        response = model.generate_content([uploaded_video, prompt], request_options={"timeout": 600})
        
        # Cleanup file from Gemini and local
        genai.delete_file(uploaded_video.name)
        os.remove(file_path)
        os.rmdir(temp_dir)

        # Parse JSON output from model
        text = response.text.replace("```json", "").replace("```", "").strip()
        profile_data = json.loads(text)

        return jsonify({"profile": profile_data})

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Failed to analyze video: {str(e)}"}), 500
