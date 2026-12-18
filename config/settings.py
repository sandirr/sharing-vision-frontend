import os

# shortcut: hanya untuk dijalankan lokal; sebelum deploy, set SECRET_KEY,
# matikan DEBUG, dan isi ALLOWED_HOSTS.
SECRET_KEY = os.environ.get("SECRET_KEY", "khusus-development")
DEBUG = True

# Alamat backend. Frontend tidak punya database; semua data lewat API ini.
API_URL = os.environ.get("API_URL", "http://127.0.0.1:8000")

INSTALLED_APPS = [
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "dashboard",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "dashboard.middleware.ApiUnavailableMiddleware",
]

# Pesan disimpan di cookie, jadi tidak perlu session.
MESSAGE_STORAGE = "django.contrib.messages.storage.cookie.CookieStorage"

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

LANGUAGE_CODE = "id"

STATIC_URL = "static/"
