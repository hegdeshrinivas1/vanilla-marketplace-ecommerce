"""Catalog, category, search, filtering, and product review endpoints."""

import math
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.database import get_db
from app.models import Category, Product, ProductReview
from app.schemas import (
    CategoryOut,
    ProductDetailOut,
    ProductListOut,
    ProductOut,
    ReviewIn,
    ReviewOut,
)


router = APIRouter(prefix="/api", tags=["catalog"])


def serialize_product(product: Product) -> ProductOut:
    """Convert a Product ORM entity with category and reviews into ProductOut."""
    reviews = product.reviews or []
    review_count = len(reviews)
    avg_rating = round(sum(r.rating for r in reviews) / review_count, 1) if review_count else 5.0
    discount_pct = 0
    if product.compare_at_price_inr and product.compare_at_price_inr > product.price_inr:
        discount_pct = round(
            ((product.compare_at_price_inr - product.price_inr) / product.compare_at_price_inr) * 100
        )
    return ProductOut(
        id=product.id,
        name=product.name,
        slug=product.slug,
        category_id=product.category_id,
        category_name=product.category.name,
        category_slug=product.category.slug,
        origin=product.origin,
        grade=product.grade,
        net_weight_label=product.net_weight_label,
        price_inr=product.price_inr,
        compare_at_price_inr=product.compare_at_price_inr,
        discount_percent=discount_pct,
        stock_qty=product.stock_qty,
        sku=product.sku,
        short_description=product.short_description,
        description=product.description,
        usage_tips=product.usage_tips,
        curing_notes=product.curing_notes,
        image_url=product.image_url,
        image_alt=product.image_alt,
        is_featured=product.is_featured,
        is_bestseller=product.is_bestseller,
        avg_rating=avg_rating,
        review_count=review_count,
        gst_included=settings.gst_included,
    )


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[CategoryOut]:
    """List all categories ordered for display along with live product counts."""
    rows = db.execute(
        select(Category, func.count(Product.id))
        .outerjoin(Product, Product.category_id == Category.id)
        .group_by(Category.id)
        .order_by(Category.display_order.asc(), Category.name.asc())
    ).all()

    return [
        CategoryOut(
            id=cat.id,
            name=cat.name,
            slug=cat.slug,
            description=cat.description,
            image_url=cat.image_url,
            product_count=count,
        )
        for cat, count in rows
    ]


@router.get("/products", response_model=ProductListOut)
def list_products(
    category: str | None = Query(default=None),
    origin: str | None = Query(default=None),
    search: str | None = Query(default=None),
    featured: bool | None = Query(default=None),
    bestseller: bool | None = Query(default=None),
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    sort: str = Query(default="featured", pattern="^(featured|price_asc|price_desc|newest|rating)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
) -> ProductListOut:
    """Filter, search, sort, and paginate storefront products."""
    stmt = (
        select(Product)
        .join(Category)
        .options(joinedload(Product.category), joinedload(Product.reviews))
    )

    if category and category != "all":
        stmt = stmt.where(Category.slug == category)
    if origin and origin.lower() != "all":
        stmt = stmt.where(func.lower(Product.origin) == origin.strip().lower())
    if featured is not None:
        stmt = stmt.where(Product.is_featured == featured)
    if bestseller is not None:
        stmt = stmt.where(Product.is_bestseller == bestseller)
    if min_price is not None:
        stmt = stmt.where(Product.price_inr >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price_inr <= max_price)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Product.name.ilike(pattern),
                Product.short_description.ilike(pattern),
                Product.origin.ilike(pattern),
                Category.name.ilike(pattern),
            )
        )

    products = list(db.scalars(stmt).unique().all())

    if sort == "price_asc":
        products.sort(key=lambda p: p.price_inr)
    elif sort == "price_desc":
        products.sort(key=lambda p: -p.price_inr)
    elif sort == "newest":
        products.sort(key=lambda p: -p.id)
    elif sort == "rating":
        products.sort(
            key=lambda p: -(sum(r.rating for r in p.reviews) / len(p.reviews) if p.reviews else 5.0)
        )
    else:
        products.sort(key=lambda p: (not p.is_bestseller, not p.is_featured, p.id))

    total = len(products)
    total_pages = max(1, math.ceil(total / page_size))
    start = (page - 1) * page_size
    sliced = products[start : start + page_size]

    return ProductListOut(
        items=[serialize_product(p) for p in sliced],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/products/{slug}", response_model=ProductDetailOut)
def get_product_detail(slug: str, db: Session = Depends(get_db)) -> ProductDetailOut:
    """Fetch complete product specification and verified reviews by slug."""
    product = db.scalar(
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.reviews))
        .where(Product.slug == slug)
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    base = serialize_product(product)
    ordered_reviews = sorted(product.reviews, key=lambda r: r.created_at, reverse=True)
    return ProductDetailOut(
        **base.model_dump(),
        reviews=[ReviewOut.model_validate(r) for r in ordered_reviews],
    )


@router.post("/products/{slug}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def add_product_review(slug: str, payload: ReviewIn, db: Session = Depends(get_db)) -> ReviewOut:
    """Submit a customer review for a product."""
    product = db.scalar(select(Product).where(Product.slug == slug))
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    review = ProductReview(
        product_id=product.id,
        author_name=payload.author_name.strip(),
        rating=payload.rating,
        title=payload.title.strip(),
        comment=payload.comment.strip(),
        verified_purchase=False,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)
