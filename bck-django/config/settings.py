import os
import sys
from datetime import timedelta
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

BASE_DIR = Path(__file__).resolve().parent.parent

TESTING = "pytest" in sys.modules


def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


DEBUG = _env("DEBUG", "true" if TESTING else "false").lower() == "true"


def _require(name: str, minimum: int) -> str:
    value = _env(name)
    if len(value) < minimum:
        raise RuntimeError(f"{name} must be set and have at least {minimum} characters")
    return value


if DEBUG:
    SECRET_KEY = _env("SECRET_KEY") or ("dev-only-secret-key-" + ("d" * 40))
    JWT_SECRET = _env("JWT_SECRET") or ("dev-only-jwt-secret-0123456789abcdef")
else:
    SECRET_KEY = _require("SECRET_KEY", 50)
    JWT_SECRET = _require("JWT_SECRET", 32)

_hosts = [h.strip() for h in _env("ALLOWED_HOSTS").split(",") if h.strip()]
_render_host = _env("RENDER_EXTERNAL_HOSTNAME")
if _render_host and _render_host not in _hosts:
    _hosts.append(_render_host)
if not _hosts:
    if DEBUG:
        _hosts = ["localhost", "127.0.0.1", "testserver"]
    else:
        raise RuntimeError("ALLOWED_HOSTS must be set in production")
ALLOWED_HOSTS = _hosts

INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.postgres",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "django_filters",
    "drf_spectacular",
    "apps.fin.cur.apps.CurConfig",
    "apps.fin.fxr.apps.FxrConfig",
    "apps.tnt.tnt.apps.TntConfig",
    "apps.tnt.sub.apps.SubConfig",
    "apps.tnt.pay.apps.PayConfig",
    "apps.usr.usr.apps.UsrConfig",
    "apps.usr.per.apps.PerConfig",
    "apps.tsk.tsk.apps.TskConfig",
    "apps.uth.uth.apps.UthConfig",
    "apps.sed.sed.apps.SedConfig",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
if TESTING:
    MIDDLEWARE = [item for item in MIDDLEWARE if "whitenoise" not in item]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {"context_processors": []},
    }
]


def database_from_url(url: str) -> dict:
    parsed = urlparse(url)
    if parsed.scheme not in ("postgres", "postgresql"):
        raise RuntimeError("DATABASE_URL must be a PostgreSQL URL")
    query = parse_qs(parsed.query)
    sslmode = query.get("sslmode", ["prefer"])[0]
    options: dict[str, str] = {}
    if sslmode:
        options["sslmode"] = sslmode
    name = unquote(parsed.path.lstrip("/"))
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": name,
        "USER": unquote(parsed.username or ""),
        "PASSWORD": unquote(parsed.password or ""),
        "HOST": parsed.hostname or "",
        "PORT": str(parsed.port or 5432),
        "CONN_MAX_AGE": 0 if TESTING else int(_env("CONN_MAX_AGE", "60")),
        "CONN_HEALTH_CHECKS": not TESTING,
        "OPTIONS": options,
    }


DATABASE_URL = _env("DATABASE_URL", "postgresql://ubuntu@localhost:5432/saas_starter")
DATABASES = {"default": database_from_url(DATABASE_URL)}

AUTH_PASSWORD_VALIDATORS = []

if TESTING:
    PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
else:
    PASSWORD_HASHERS = [
        "django.contrib.auth.hashers.Argon2PasswordHasher",
        "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    ]

LANGUAGE_CODE = "es"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

_cors = [o.strip().rstrip("/") for o in _env("CORS_ORIGIN").split(",") if o.strip()]
if _cors:
    CORS_ALLOWED_ORIGINS = _cors
    CORS_ALLOW_ALL_ORIGINS = False
elif DEBUG:
    CORS_ALLOW_ALL_ORIGINS = True
else:
    CORS_ALLOWED_ORIGINS = []
    CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = False

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["apps.uth.uth.authentication.JwtAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["apps.utl.renderers.ApiJSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
    "EXCEPTION_HANDLER": "apps.utl.exceptions.api_exception_handler",
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_THROTTLE_RATES": {
        "login": "10/min",
        "refresh": "30/min",
    },
    "UNAUTHENTICATED_USER": "django.contrib.auth.models.AnonymousUser",
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": False,
    "ALGORITHM": "HS256",
    "SIGNING_KEY": JWT_SECRET,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
}

SPECTACULAR_SETTINGS = {
    "TITLE": "SaaS Starter API",
    "DESCRIPTION": "API multi-tenant (Django REST Framework)",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "SCHEMA_PATH_PREFIX": r"/",
}

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    # El healthcheck de Render llega por HTTP al puerto, sin el header del proxy.
    SECURE_REDIRECT_EXEMPT = [r"^health$"]
    SECURE_HSTS_SECONDS = 31_536_000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    X_FRAME_OPTIONS = "DENY"
    SECURE_REFERRER_POLICY = "same-origin"

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "json": {"()": "apps.utl.logging.JsonFormatter"},
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "json",
        },
    },
    "root": {"handlers": ["console"], "level": "INFO"},
    "loggers": {
        "django.server": {"handlers": ["console"], "level": "INFO", "propagate": False},
    },
}
