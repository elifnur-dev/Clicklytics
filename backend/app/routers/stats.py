from collections import Counter
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.link_schemas import DailyStat, LinkOut, LinkStatsOut
from app.models import Click, Link, User
from app.security import get_current_user

router = APIRouter(tags=["stats"])


def _to_utc_date(dt: datetime) -> date:
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).date()
    return dt.date()


@router.get("/api/links/{link_id}/stats", response_model=LinkStatsOut)
def get_link_stats(
    link_id: int,
    days: int = Query(default=7),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if days not in (7, 30):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="days must be 7 or 30",
        )
    link = db.query(Link).filter(Link.id == link_id).first()
    if link is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found",
        )
    if link.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view stats for this link",
        )

    clicks = db.query(Click).filter(Click.link_id == link.id).all()

    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)
    daily_counts: dict[str, int] = {
        (start_date + timedelta(days=i)).isoformat(): 0 for i in range(days)
    }

    devices = Counter()
    browsers = Counter()
    referrers = Counter()

    for click in clicks:
        click_day = _to_utc_date(click.clicked_at)
        if start_date <= click_day <= today:
            day_key = click_day.isoformat()
            daily_counts[day_key] = daily_counts.get(day_key, 0) + 1
            devices[click.device_type] += 1
            browsers[click.browser] += 1
            referrers[click.referrer or "direct"] += 1

    daily = [DailyStat(date=day, clicks=count) for day, count in daily_counts.items()]

    return LinkStatsOut(
        link_id=link.id,
        total_clicks=max(link.click_count, len(clicks)),
        daily=daily,
        devices=dict(devices),
        browsers=dict(browsers),
        referrers=dict(referrers),
    )


@router.get("/api/stats/top", response_model=list[LinkOut])
def get_top_links(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    links = (
        db.query(Link)
        .filter(Link.user_id == current_user.id)
        .order_by(Link.click_count.desc(), Link.created_at.desc(), Link.id.desc())
        .limit(5)
        .all()
    )
    return [LinkOut.from_model(link) for link in links]
