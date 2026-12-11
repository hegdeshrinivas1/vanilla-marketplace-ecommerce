"""Admin management endpoints for orders, products, messages, B2B leads, and subscribers."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.auth import require_admin
from app.database import get_db
from app.models import (
    B2BInquiry,
    Category,
    ContactMessage,
    NewsletterSubscriber,
    Order,
    Product,
    User,
)
from app.routers.products import serialize_product
from app.schemas import (
    B2BInquiryOut,
    ContactOut,
    NewsletterOut,
    OrderOut,
    OrderStatusUpdateIn,
    ProductCreateIn,
    ProductOut,
    ProductUpdateIn,
)


router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/overview")
def admin_overview(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    """Return key storefront metrics for the admin dashboard."""
    order_count = db.scalar(select(func.count(Order.id))) or 0
    revenue = db.scalar(select(func.coalesce(func.sum(Order.total_inr), 0))) or 0
    product_count = db.scalar(select(func.count(Product.id))) or 0
    message_count = db.scalar(select(func.count(ContactMessage.id))) or 0
    b2b_count = db.scalar(select(func.count(B2BInquiry.id))) or 0
    subscriber_count = db.scalar(select(func.count(NewsletterSubscriber.id))) or 0
    return {
        "orders": int(order_count),
        "revenue_inr": int(revenue),
        "products": int(product_count),
        "contact_messages": int(message_count),
        "b2b_inquiries": int(b2b_count),
        "newsletter_subscribers": int(subscriber_count),
    }


@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[OrderOut]:
    """List all storefront orders newest-first."""
    orders = list(
        db.scalars(select(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc()))
        .unique()
        .all()
    )
    return [OrderOut.model_validate(o) for o in orders]


@router.patch("/orders/{order_id}", response_model=OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdateIn,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> OrderOut:
    """Update an order's fulfillment status."""
    order = db.scalar(select(Order).options(joinedload(Order.items)).where(Order.id == order_id))
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    order.order_status = payload.order_status
    if payload.order_status == "delivered":
        order.payment_status = "paid"
    db.commit()
    db.refresh(order)
    return OrderOut.model_validate(order)


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: ProductCreateIn,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ProductOut:
    """Create a new product in the catalog."""
    if db.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")
    if db.scalar(select(Product).where(Product.slug == payload.slug)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already exists.")
    if db.scalar(select(Product).where(Product.sku == payload.sku)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="SKU already exists.")

    product = Product(**payload.model_dump())
    db.add(product)
    db.commit()

    created = db.scalar(
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.reviews))
        .where(Product.id == product.id)
    )
    return serialize_product(created)


@router.patch("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: ProductUpdateIn,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ProductOut:
    """Update pricing, stock, or merchandising flags on a product."""
    product = db.scalar(
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.reviews))
        .where(Product.id == product_id)
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return serialize_product(product)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    """Delete a product from the catalog."""
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    db.delete(product)
    db.commit()


@router.get("/messages", response_model=list[ContactOut])
def admin_list_messages(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[ContactOut]:
    """List submitted contact messages."""
    msgs = list(db.scalars(select(ContactMessage).order_by(ContactMessage.created_at.desc())).all())
    return [ContactOut.model_validate(m) for m in msgs]


@router.get("/b2b", response_model=list[B2BInquiryOut])
def admin_list_b2b(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[B2BInquiryOut]:
    """List submitted B2B wholesale inquiries."""
    leads = list(db.scalars(select(B2BInquiry).order_by(B2BInquiry.created_at.desc())).all())
    return [B2BInquiryOut.model_validate(l) for l in leads]


@router.get("/subscribers", response_model=list[NewsletterOut])
def admin_list_subscribers(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[NewsletterOut]:
    """List newsletter subscribers."""
    subs = list(
        db.scalars(select(NewsletterSubscriber).order_by(NewsletterSubscriber.created_at.desc())).all()
    )
    return [
        NewsletterOut(id=s.id, email=s.email, created_at=s.created_at, message="Active")
        for s in subs
    ]
