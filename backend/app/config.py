import os

SECRET_KEY = os.getenv("SECRET_KEY", "smart-scenic-area-jwt-secret-key-2024-secure")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data/scenic_area.db")
