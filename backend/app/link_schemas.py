from datetime import datetime

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, TypeAdapter, field_validator

from app.config import settings

_http_url_adapter = TypeAdapter(AnyHttpUrl)


class LinkCreate(BaseModel):
    url: str
    custom_code: str | None = None

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        cleaned = value.strip()
        _http_url_adapter.validate_python(cleaned)
        return cleaned


class LinkOut(BaseModel):
    id: int
    short_code: str
    short_url: str
    original_url: str
    click_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_model(cls, link) -> "LinkOut":
        base = settings.BASE_URL.rstrip("/")
        return cls(
            id=link.id,
            short_code=link.short_code,
            short_url=f"{base}/{link.short_code}",
            original_url=link.original_url,
            click_count=link.click_count,
            created_at=link.created_at,
        )


class DailyStat(BaseModel):
    date: str
    clicks: int


class LinkStatsOut(BaseModel):
    link_id: int
    total_clicks: int
    daily: list[DailyStat]
    devices: dict[str, int]
    browsers: dict[str, int]
    referrers: dict[str, int]
