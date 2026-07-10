import os

os.environ.setdefault("DB_ENGINE", "sqlite")
os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ.setdefault("AI_MODE", "mock")
os.environ.setdefault("EMAIL_MODE", "mock")
