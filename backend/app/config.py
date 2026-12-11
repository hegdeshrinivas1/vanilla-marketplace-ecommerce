"""Application configuration serving as the single source of truth for store rules and links."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Storefront, shipping, social, and security settings."""

    model_config = SettingsConfigDict(env_file=str(BASE_DIR / ".env"), extra="ignore")

    app_title: str = "Vanilla Marketplace API"
    app_version: str = "1.0.0"
    database_url: str = f"sqlite:///{(BASE_DIR / 'vanilla_marketplace.db').as_posix()}"

    jwt_secret: str = "vanilla-marketplace-dev-secret-change-in-production-32b"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7

    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]
    cors_origin_regex: str | None = r"https://.*\.(onrender\.com|netlify\.app)"

    # Single source of truth for store copy & shipping rules (digital project, no phone/address)
    store_name: str = "Vanilla Marketplace"
    store_legal_name: str = "Vanilla Marketplace"
    store_tagline: str = "Farm-Grown Vanilla & Botanicals"
    certification_badge: str = "Farm-Grown Botanicals • Zero Synthetic Additives • Pan-India Dispatch"
    project_note: str = "100% Pure Botanicals • Direct Farm Harvest"

    free_shipping_threshold: int = 499
    standard_shipping_fee: int = 60
    b2b_free_shipping_threshold: int = 5000
    gst_included: bool = True

    contact_email: str = "hello@vanillamarketplace.in"
    b2b_email: str = "wholesale@vanillamarketplace.in"

    social_instagram: str = "https://www.instagram.com/vanillamarketplace"
    social_facebook: str = "https://www.facebook.com/vanillamarketplace"
    social_youtube: str = "https://www.youtube.com/@vanillamarketplace"


settings = Settings()
