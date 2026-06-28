import os
import logging
import google.generativeai as genai

logging.basicConfig()

# configure API key (dotenv is loaded elsewhere via connection.py)
API_KEY = os.getenv("GEMINI_API_KEY")

if API_KEY and API_KEY != "GEMINI_API_KEY":
    try:
        genai.configure(api_key=API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")
    except Exception:
        logging.exception("Failed to configure Gemini model")
        model = None
else:
    model = None


def ask_ai(question):
    """Ask the configured Gemini model a question.

    Returns a string with the model's reply or an error message.
    """
    if not model:
        return "AI not configured. Set GEMINI_API_KEY in backend/.env"

    prompt = f"""
    You are EduPath AI Mentor.

    Help students with:
    - Career Guidance
    - Study Advice
    - Skill Development
    - Mental Wellness

    Student Question:
    {question}
    """

    try:
        response = model.generate_content(prompt)
        # SDKs may expose text differently; try common attributes
        if hasattr(response, "text") and response.text:
            return response.text
        if hasattr(response, "result"):
            return str(response.result)
        return str(response)
    except Exception as e:
        logging.exception("AI request failed")
        return f"AI error: {str(e)}"