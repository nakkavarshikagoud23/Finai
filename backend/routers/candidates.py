from fastapi import APIRouter, UploadFile, Form, File
import uuid
from services import db_service, ai_service

router = APIRouter()

@router.get("/")
def get_candidates():
    candidates = db_service.get_all_candidates()
    return {"candidates": candidates}

@router.post("/upload")
async def upload_resume(
    role: str = Form(...),
    file: UploadFile = File(...)
):
    # In a real app, we would extract text from the PDF using PyMuPDF or similar
    # For now, we simulate reading the text
    content = await file.read()
    simulated_text = content.decode("utf-8", errors="ignore")[:1000] 
    
    # Send to AI for parsing and ATS scoring
    ai_results = ai_service.parse_resume_and_score(simulated_text, role)
    
    # Determine status
    status = "Shortlisted" if ai_results.get("ATS_Score", 0) >= 70 else "Rejected"
    
    # Save to database
    candidate_record = {
        "CandidateID": str(uuid.uuid4())[:8],
        "Applied_Role": role,
        "FullName": ai_results.get("FullName", "Unknown"),
        "Email": ai_results.get("Email", ""),
        "Phone": ai_results.get("Phone", ""),
        "Extracted_Skills": ai_results.get("Extracted_Skills", ""),
        "ATS_Score": ai_results.get("ATS_Score", 0),
        "Status": status
    }
    
    db_service.add_candidate(candidate_record)
    
    return {"message": "Resume processed successfully", "candidate": candidate_record}
