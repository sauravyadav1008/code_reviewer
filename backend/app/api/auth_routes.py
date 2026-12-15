from typing import Optional
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from config import settings
from utils.logger import logger

router = APIRouter()


class GitHubCallbackRequest(BaseModel):
    code: str
    redirect_uri: Optional[str] = None


@router.get("/auth/github/config")
async def get_github_oauth_config():
    """Return public GitHub OAuth configuration (never exposes client secret)."""
    enabled = bool(settings.GITHUB_CLIENT_ID and settings.GITHUB_CLIENT_SECRET)
    return {
        "enabled": enabled,
        "client_id": settings.GITHUB_CLIENT_ID if enabled else "",
    }


@router.post("/auth/github/callback")
async def github_oauth_callback(payload: GitHubCallbackRequest):
    """Exchange a GitHub OAuth authorization code for a user access token and profile."""
    if not settings.GITHUB_CLIENT_ID or not settings.GITHUB_CLIENT_SECRET:
        raise HTTPException(
            status_code=500,
            detail="GitHub OAuth is not configured on the backend (missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET).",
        )

    token_payload = {
        "client_id": settings.GITHUB_CLIENT_ID,
        "client_secret": settings.GITHUB_CLIENT_SECRET,
        "code": payload.code,
    }
    if payload.redirect_uri:
        token_payload["redirect_uri"] = payload.redirect_uri

    async with httpx.AsyncClient(timeout=20.0) as client:
        token_resp = await client.post(
            "https://github.com/login/oauth/access_token",
            json=token_payload,
            headers={"Accept": "application/json"},
        )

        if token_resp.status_code != 200:
            logger.error(f"GitHub token exchange HTTP {token_resp.status_code}: {token_resp.text}")
            raise HTTPException(status_code=400, detail="Failed to exchange GitHub authorization code.")

        token_data = token_resp.json()
        access_token = token_data.get("access_token")
        if not access_token:
            error_desc = token_data.get("error_description") or token_data.get("error") or "Invalid OAuth code"
            raise HTTPException(status_code=400, detail=error_desc)

        gh_headers = {
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github.v3+json",
        }
        user_resp = await client.get("https://api.github.com/user", headers=gh_headers)
        if user_resp.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to fetch GitHub user profile.")

        user_data = user_resp.json()
        email = user_data.get("email")
        if not email:
            # Best-effort fetch primary verified email if profile email is private
            try:
                emails_resp = await client.get("https://api.github.com/user/emails", headers=gh_headers)
                if emails_resp.status_code == 200:
                    emails = emails_resp.json()
                    primary = next((e["email"] for e in emails if e.get("primary") and e.get("verified")), None)
                    email = primary or (emails[0]["email"] if emails else None)
            except Exception:
                pass

        login = user_data.get("login", "")
        if not email and login:
            email = f"{login}@users.noreply.github.com"

        return {
            "access_token": access_token,
            "user": {
                "login": login,
                "name": user_data.get("name") or login,
                "avatar_url": user_data.get("avatar_url") or "",
                "email": email or "",
            },
        }
