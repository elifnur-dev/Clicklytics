import secrets
import string
from collections.abc import Callable

ALPHABET = string.ascii_letters + string.digits


def generate_code(
    exists: Callable[[str], bool], length: int = 7, max_attempts: int = 100
) -> str:
    """Generate a cryptographically random short code not already present."""
    for _ in range(max_attempts):
        code = "".join(secrets.choice(ALPHABET) for _ in range(length))
        if not exists(code):
            return code
    raise RuntimeError("Could not generate a unique short code")
