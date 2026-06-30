from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import candidates, features, auth

app = FastAPI(title="AI Recruitment System API")

# Setup CORS to allow the React frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(candidates.router, prefix="/api/candidates", tags=["Candidates"])
app.include_router(features.router, prefix="/api/features", tags=["Features"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])

@app.get("/")
def read_root():
    return {"message": "AI Recruitment Backend is Running"}
