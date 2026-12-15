from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from api.review_routes import router as review_router
from api.repo_routes import router as repo_router
from api.auth_routes import router as auth_router
from config import settings

app = FastAPI(
    title="Coder - AI Code Review",
    description="Multi-agent code review system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(review_router, prefix="/api", tags=["review"])
app.include_router(repo_router, prefix="/api", tags=["repo"])
app.include_router(auth_router, prefix="/api", tags=["auth"])

# Debug: Print all registered routes
print("\n--- Registered Routes ---")
for route in app.routes:
    methods = getattr(route, "methods", "GET")
    print(f"{methods} {route.path}")
print("GROQ_API_KEY configured:", bool(settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")))
print("GITHUB_TOKEN configured:", bool(os.getenv("GITHUB_TOKEN")))
print("------------------------\n")


@app.get("/")
async def root():
    return {"status": "ok", "service": "LuminaReview API", "docs": "/docs"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
        reload_excludes=["*/data/*", "*/chroma_db/*"]
    )
