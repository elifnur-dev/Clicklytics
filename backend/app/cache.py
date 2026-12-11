import redis

from app.config import settings

CACHE_TTL_SECONDS = 86400
_redis_client: redis.Redis | None = None


def _cache_key(short_code: str) -> str:
    return f"link:{short_code}"


def get_redis_client() -> redis.Redis:
    global _redis_client
    if _redis_client is None:
        _redis_client = redis.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=1,
            socket_timeout=1,
        )
    return _redis_client


def get_cache_client() -> redis.Redis:
    return get_redis_client()


def get_url(short_code: str, client: redis.Redis | None = None) -> str | None:
    target = client if client is not None else get_redis_client()
    try:
        value = target.get(_cache_key(short_code))
        if isinstance(value, bytes):
            return value.decode("utf-8")
        return value
    except redis.RedisError:
        return None


def set_url(
    short_code: str, original_url: str, client: redis.Redis | None = None
) -> None:
    target = client if client is not None else get_redis_client()
    try:
        target.set(_cache_key(short_code), original_url, ex=CACHE_TTL_SECONDS)
    except redis.RedisError:
        return None


def delete_url(short_code: str, client: redis.Redis | None = None) -> None:
    target = client if client is not None else get_redis_client()
    try:
        target.delete(_cache_key(short_code))
    except redis.RedisError:
        return None
