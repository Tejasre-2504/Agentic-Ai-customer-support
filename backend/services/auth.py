import secrets

VALID_USERNAME = "admin"
VALID_PASSWORD = "admin123"
_active_tokens: set[str] = set()


def authenticate(username: str, password: str) -> str | None:
    if username != VALID_USERNAME or password != VALID_PASSWORD:
        return None
    token = f"demo-token-{secrets.token_hex(16)}"
    _active_tokens.add(token)
    return token


def verify_token(token: str | None) -> bool:
    if not token:
        return False
    return token in _active_tokens
