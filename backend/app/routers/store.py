"""Storefront configuration endpoint (single source of truth)."""

from fastapi import APIRouter

from app.config import settings
from app.schemas import SocialLinksOut, StoreConfigOut


router = APIRouter(prefix="/api/store", tags=["store"])


@router.get("/config", response_model=StoreConfigOut)
def get_store_config() -> StoreConfigOut:
    """Return store metadata, shipping thresholds, digital contact info, and social links."""
    return StoreConfigOut(
        store_name=settings.store_name,
        store_legal_name=settings.store_legal_name,
        store_tagline=settings.store_tagline,
        certification_badge=settings.certification_badge,
        project_note=settings.project_note,
        free_shipping_threshold=settings.free_shipping_threshold,
        standard_shipping_fee=settings.standard_shipping_fee,
        b2b_free_shipping_threshold=settings.b2b_free_shipping_threshold,
        gst_included=settings.gst_included,
        contact_email=settings.contact_email,
        b2b_email=settings.b2b_email,
        social_links=SocialLinksOut(
            instagram=settings.social_instagram,
            facebook=settings.social_facebook,
            youtube=settings.social_youtube,
        ),
    )
