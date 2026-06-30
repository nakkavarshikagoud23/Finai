from fastapi import APIRouter
from pydantic import BaseModel
from services import ai_service

router = APIRouter()

# In-memory settings state for prototype
blind_screening_state = {"active": True}

class GitHubRequest(BaseModel):
    username: str

class JDRequest(BaseModel):
    jd_text: str

class OfferRequest(BaseModel):
    candidate_id: str
    candidate_name: str
    role: str
    salary: str
    start_date: str
    email: str

class CandidateFeatureRequest(BaseModel):
    candidate_id: str

class BlindScreeningToggle(BaseModel):
    active: bool

@router.get("/blind-screening")
def get_blind_screening():
    return blind_screening_state

@router.post("/blind-screening")
def set_blind_screening(req: BlindScreeningToggle):
    blind_screening_state["active"] = req.active
    return blind_screening_state

@router.post("/analyze-github")
def analyze_github(req: GitHubRequest):
    result = ai_service.analyze_github_profile(req.username)
    return result

@router.post("/scan-jd")
def scan_jd(req: JDRequest):
    result = ai_service.scan_jd_for_bias(req.jd_text)
    return result

@router.post("/send-offer")
def send_offer(req: OfferRequest):
    # Simulate API call to DocuSign / HelloSign
    return {
        "status": "success",
        "envelope_id": "ds-8a9d821a-3c72-4f3b-b92c-88ab91c89f1d",
        "message": f"Offer letter envelope successfully created and sent to {req.candidate_name} ({req.email}) via DocuSign API."
    }

@router.post("/initiate-background-check")
def initiate_background_check(req: CandidateFeatureRequest):
    return {
        "status": "success",
        "provider": "Checkr",
        "package": "Standard Criminal + SSN Trace",
        "screening_id": "ch_9f3d2a1b8c7d",
        "message": "Background check successfully requested via Checkr API hook."
    }

@router.post("/sync-it")
def sync_it(req: CandidateFeatureRequest):
    return {
        "status": "success",
        "jira_ticket": "SR-9482",
        "okta_status": "Synced",
        "email_created": "provisioned",
        "message": "IT Provisioning flow triggered: Jira ticket SR-9482 opened; Okta employee profile created."
    }
