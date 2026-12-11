import string

import pytest

from app.shortener import ALPHABET, generate_code


def test_generate_code_returns_7_alphanumeric_chars():
    code = generate_code(exists=lambda _: False)
    assert len(code) == 7
    assert all(ch in ALPHABET for ch in code)
    assert len(ALPHABET) == 62
    assert set(ALPHABET) == set(string.ascii_letters + string.digits)


def test_generate_code_retries_on_collision():
    attempts = {"count": 0}

    def exists_first_two(code: str) -> bool:
        attempts["count"] += 1
        return attempts["count"] <= 2

    code = generate_code(exists=exists_first_two, length=7)
    assert len(code) == 7
    assert attempts["count"] == 3


def test_generate_code_raises_when_max_attempts_exceeded():
    with pytest.raises(RuntimeError):
        generate_code(exists=lambda _: True, length=7, max_attempts=5)
