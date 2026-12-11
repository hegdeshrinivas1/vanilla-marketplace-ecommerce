"""Blog journal, contact form, newsletter signup, and B2B wholesale inquiry endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import B2BInquiry, BlogPost, ContactMessage, NewsletterSubscriber
from app.schemas import (
    B2BInquiryIn,
    B2BInquiryOut,
    BlogPostOut,
    ContactIn,
    ContactOut,
    NewsletterIn,
    NewsletterOut,
)


router = APIRouter(prefix="/api", tags=["engagement"])


@router.get("/blog", response_model=list[BlogPostOut])
def list_blog_posts(
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[BlogPostOut]:
    """List editorial journal posts, optionally filtered by category."""
    stmt = select(BlogPost).order_by(BlogPost.id.asc())
    if category and category.lower() != "all":
        stmt = stmt.where(BlogPost.category == category)
    posts = list(db.scalars(stmt).all())
    return [BlogPostOut.model_validate(p) for p in posts]


@router.get("/blog/{slug}", response_model=BlogPostOut)
def get_blog_post(slug: str, db: Session = Depends(get_db)) -> BlogPostOut:
    """Fetch a single blog post by slug."""
    post = db.scalar(select(BlogPost).where(BlogPost.slug == slug))
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return BlogPostOut.model_validate(post)


@router.post("/contact", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
def submit_contact_message(payload: ContactIn, db: Session = Depends(get_db)) -> ContactOut:
    """Persist a customer message from the Contact Us page."""
    msg = ContactMessage(
        name=payload.name.strip(),
        email=payload.email,
        phone=payload.phone.strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return ContactOut.model_validate(msg)


@router.post("/newsletter", response_model=NewsletterOut, status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(payload: NewsletterIn, db: Session = Depends(get_db)) -> NewsletterOut:
    """Subscribe an email address to the store newsletter (idempotent if already subscribed)."""
    existing = db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.email == payload.email))
    if existing:
        return NewsletterOut(
            id=existing.id,
            email=existing.email,
            created_at=existing.created_at,
            message="You are already subscribed to Vanilla Marketplace updates!",
        )

    sub = NewsletterSubscriber(email=payload.email)
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return NewsletterOut(
        id=sub.id,
        email=sub.email,
        created_at=sub.created_at,
        message="Welcome to the Vanilla Community! Watch your inbox for harvest notes and offers.",
    )


@router.post("/b2b", response_model=B2BInquiryOut, status_code=status.HTTP_201_CREATED)
def submit_b2b_inquiry(payload: B2BInquiryIn, db: Session = Depends(get_db)) -> B2BInquiryOut:
    """Submit a wholesale / B2B bulk sourcing inquiry."""
    inquiry = B2BInquiry(
        company_name=payload.company_name.strip(),
        contact_name=payload.contact_name.strip(),
        email=payload.email,
        phone=payload.phone.strip(),
        product_interest=payload.product_interest.strip(),
        estimated_monthly_qty=payload.estimated_monthly_qty.strip(),
        message=payload.message.strip(),
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return B2BInquiryOut.model_validate(inquiry)
