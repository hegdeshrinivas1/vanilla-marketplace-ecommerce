"""Order creation, checkout verification, and order lookup endpoints."""

import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.auth import get_optional_user, require_user
from app.database import get_db
from app.models import Order, OrderItem, Product, User
from app.routers.cart import compute_cart_summary, get_cart_items_for_owner, resolve_session_id
from app.schemas import OrderCreateIn, OrderOut


router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreateIn,
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> OrderOut:
    """Place an order from the active cart, deduct inventory, and clear the cart."""
    summary = compute_cart_summary(db, session_id, user, coupon_code=payload.coupon_code)
    if not summary.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty. Add items before checking out.",
        )

    cart_orm_items = get_cart_items_for_owner(db, session_id, user)
    for cart_item in cart_orm_items:
        product = db.get(Product, cart_item.product_id)
        if product is None or product.stock_qty < cart_item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{cart_item.product.name}'.",
            )
        product.stock_qty -= cart_item.quantity

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    order_number = f"VM-{stamp}-{secrets.token_hex(3).upper()}"
    payment_status = "paid" if payload.payment_method == "upi_card" else "pending_cod"

    order = Order(
        order_number=order_number,
        user_id=user.id if user else None,
        session_id=session_id,
        customer_name=payload.customer_name.strip(),
        customer_email=payload.customer_email.strip().lower(),
        customer_phone=payload.customer_phone.strip(),
        shipping_address=payload.shipping_address.strip(),
        city=payload.city.strip(),
        state=payload.state.strip(),
        pincode=payload.pincode.strip(),
        payment_method=payload.payment_method,
        payment_status=payment_status,
        order_status="confirmed",
        coupon_code=summary.coupon_code,
        subtotal_inr=summary.subtotal_inr,
        discount_inr=summary.discount_inr,
        shipping_inr=summary.shipping_inr,
        total_inr=summary.total_inr,
        notes=payload.notes.strip(),
    )
    db.add(order)
    db.flush()

    for line in summary.items:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=line.product_id,
                product_name=line.name,
                product_slug=line.slug,
                unit_price_inr=line.price_inr,
                quantity=line.quantity,
                line_total_inr=line.line_total_inr,
            )
        )

    for cart_item in cart_orm_items:
        db.delete(cart_item)

    db.commit()
    created = db.scalar(
        select(Order).options(joinedload(Order.items)).where(Order.id == order.id)
    )
    return OrderOut.model_validate(created)


@router.get("/mine", response_model=list[OrderOut])
def list_my_orders(
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
) -> list[OrderOut]:
    """Return orders placed by the authenticated user."""
    orders = list(
        db.scalars(
            select(Order)
            .options(joinedload(Order.items))
            .where(Order.user_id == current_user.id)
            .order_by(Order.created_at.desc())
        )
        .unique()
        .all()
    )
    return [OrderOut.model_validate(o) for o in orders]


@router.get("/track/{order_number}", response_model=OrderOut)
def track_order(
    order_number: str,
    email: str = Query(min_length=5),
    db: Session = Depends(get_db),
) -> OrderOut:
    """Allow guest or logged-in customers to track an order by number + email."""
    order = db.scalar(
        select(Order)
        .options(joinedload(Order.items))
        .where(
            Order.order_number == order_number.strip().upper(),
            Order.customer_email == email.strip().lower(),
        )
    )
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No matching order found for that order number and email.",
        )
    return OrderOut.model_validate(order)
