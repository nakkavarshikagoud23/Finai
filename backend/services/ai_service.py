import json
from openai import OpenAI

# Initialize the OpenAI client with the provided API key pointing to Google AI Studio compatibility endpoint
client = OpenAI(
    api_key="AQ.Ab8RN6JGmyOQPxJsezgq8SPXIM-v84JzIcXsW78NzoXhsjBojg",
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
)

def parse_resume_and_score(resume_text: str, role: str):
    """
    Uses OpenAI to extract resume details and calculate an ATS score against the job role.
    """
    
    prompt = f"""
    You are an expert HR AI Assistant. 
    A candidate has applied for the role of '{role}'. 
    Below is the text extracted from their resume.
    
    Extract the following information and calculate an ATS score (0-100) based on how well the candidate matches the '{role}' role.
    Return ONLY a valid JSON object with these exact keys:
    "FullName": (string or "Unknown"),
    "Email": (string),
    "Phone": (string),
    "Extracted_Skills": (string, comma-separated),
    "ATS_Score": (integer between 0 and 100)
    
    Resume Text:
    {resume_text}
    """
    
    try:
        response = client.chat.completions.create(
            model="gemini-3.5-flash",
            messages=[
                {"role": "system", "content": "You are a helpful HR data extraction assistant that outputs strict JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={ "type": "json_object" }
        )
        
        result_json = response.choices[0].message.content
        parsed_data = json.loads(result_json)
        
        return {
            "FullName": parsed_data.get("FullName", "Unknown"),
            "Email": parsed_data.get("Email", ""),
            "Phone": parsed_data.get("Phone", ""),
            "Extracted_Skills": parsed_data.get("Extracted_Skills", ""),
            "ATS_Score": parsed_data.get("ATS_Score", 0)
        }
        
    except Exception as e:
        print(f"OpenAI Error: {e}")
        # Fallback if the API fails (e.g. invalid key or quota exceeded)
        return {
            "FullName": "AI Error",
            "Email": "",
            "Phone": "",
            "Extracted_Skills": f"Error: {str(e)}",
            "ATS_Score": 0
        }

def analyze_github_profile(github_username: str):
    """
    Simulates analyzing a GitHub profile (In a real app, we would fetch repos via GitHub API first)
    """
    prompt = f"Analyze the coding profile for GitHub user '{github_username}' and provide a summary of their estimated skill level, top languages, and code quality."
    
    try:
        response = client.chat.completions.create(
            model="gemini-3.5-flash",
            messages=[
                {"role": "system", "content": "You are a technical recruiter AI. Be concise."},
                {"role": "user", "content": prompt}
            ]
        )
        return {"analysis": response.choices[0].message.content}
    except Exception as e:
        return {"analysis": f"API Error: {str(e)}"}

def scan_jd_for_bias(jd_text: str):
    """
    Scans a Job Description for biased language and suggests inclusive alternatives.
    """
    prompt = f"Scan the following job description for any gender-biased, age-biased, or exclusionary language. Return ONLY a valid JSON object with keys: 'biased_terms_found' (array of strings), 'suggestions' (string with rewrite advice).\n\nJob Description:\n{jd_text}"
    
    try:
        response = client.chat.completions.create(
            model="gemini-3.5-flash",
            messages=[
                {"role": "system", "content": "You are a DEI expert AI that outputs strict JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={ "type": "json_object" }
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {"biased_terms_found": [], "suggestions": f"Error scanning JD: {str(e)}"}
