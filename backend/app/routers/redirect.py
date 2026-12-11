from urllib.parse import urlparse

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from user_agents import parse as parse_ua

from app import cache
from app.cache import get_cache_client
from app.database import get_session_factory
from app.models import Click, Link

router = APIRouter(tags=["redirect"])


def parse_user_agent(user_agent: str | None) -> tuple[str, str]:
    ua = parse_ua(user_agent or "")
    if ua.is_tablet:
        device_type = "tablet"
    elif ua.is_mobile:
        device_type = "mobile"
    else:
        device_type = "desktop"

    browser = ua.browser.family if ua.browser and ua.browser.family else "Other"
    return device_type, browser


def extract_referrer(referer: str | None) -> str:
    if not referer or not referer.strip():
        return "direct"
    parsed = urlparse(referer.strip())
    host = (parsed.netloc or parsed.path).strip().lower()
    if host.startswith("www."):
        host = host[4:]
    return host or "direct"


def record_click(
    short_code: str,
    user_agent: str | None,
    referer: str | None,
    session_factory,
) -> None:
    device_type, browser = parse_user_agent(user_agent)
    referrer = extract_referrer(referer)

    db = session_factory()
    try:
        link = db.query(Link).filter(Link.short_code == short_code).first()
        if link is None:
            return
        link.click_count += 1
        click = Click(
            link_id=link.id,
            device_type=device_type,
            browser=browser,
            referrer=referrer,
        )
        db.add(click)
        db.commit()
    finally:
        db.close()


@router.get("/{short_code}")
def redirect_to_url(
    short_code: str,
    request: Request,
    background_tasks: BackgroundTasks,
    session_factory=Depends(get_session_factory),
    cache_client=Depends(get_cache_client),
):
    original_url = cache.get_url(short_code, client=cache_client)

    if original_url is None:
        db = session_factory()
        try:
            link = db.query(Link).filter(Link.short_code == short_code).first()
            if link is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Short link not found",
                )
            original_url = link.original_url
        finally:
            db.close()

        cache.set_url(short_code, original_url, client=cache_client)

    background_tasks.add_task(
        record_click,
        short_code,
        request.headers.get("user-agent"),
        request.headers.get("referer"),
        session_factory,
    )
    return RedirectResponse(url=original_url, status_code=status.HTTP_302_FOUND)
