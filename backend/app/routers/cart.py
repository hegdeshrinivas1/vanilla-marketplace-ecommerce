"""Shopping cart, coupon validation, and shipping fee calculation endpoints."""

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.auth import get_optional_user
from app.config import settings
from app.database import get_db
from app.models import CartItem, Coupon, Product, User
from app.schemas import CartItemAddIn, CartItemOut, CartItemUpdateIn, CartSummaryOut


router = APIRouter(prefix="/api/cart", tags=["cart"])


def resolve_session_id(x_cart_session: str | None = Header(default=None)) -> str:
    """Require or fallback to a deterministic guest session ID header."""
    if not x_cart_session or not x_cart_session.strip():
        return "guest-default"
    return x_cart_session.strip()[:100]


def get_cart_items_for_owner(db: Session, session_id: str, user: User | None) -> list[CartItem]:
    """Load cart items tied to the current session (and merge user items if authenticated)."""
    if user is not None:
        session_items = list(
            db.scalars(
                select(CartItem)
                .options(joinedload(CartItem.product))
                .where(CartItem.session_id == session_id, CartItem.user_id.is_(None))
            ).all()
        )
        if session_items:
            for item in session_items:
                existing_user_item = db.scalar(
                    select(CartItem).where(
                        CartItem.user_id == user.id,
                        CartItem.product_id == item.product_id,
                    )
                )
                if existing_user_item:
                    existing_user_item.quantity = min(50, existing_user_item.quantity + item.quantity)
                    db.delete(item)
                else:
                    item.user_id = user.id
            db.commit()

        return list(
            db.scalars(
                select(CartItem)
                .options(joinedload(CartItem.product))
                .where(CartItem.user_id == user.id)
                .order_by(CartItem.id.asc())
            ).all()
        )

    return list(
        db.scalars(
            select(CartItem)
            .options(joinedload(CartItem.product))
            .where(CartItem.session_id == session_id, CartItem.user_id.is_(None))
            .order_by(CartItem.id.asc())
        ).all()
    )


def evaluate_coupon(db: Session, code: str | None, subtotal_inr: int) -> tuple[Coupon | None, int, str | None]:
    """Validate an optional coupon code and return (Coupon, discount_inr, description)."""
    if not code or not code.strip():
        return None, 0, None
    clean_code = code.strip().upper()
    coupon = db.scalar(select(Coupon).where(Coupon.code == clean_code, Coupon.is_active.is_(True)))
    if coupon is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Coupon code '{clean_code}' is invalid or expired.",
        )
    if subtotal_inr < coupon.min_order_inr:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Coupon '{clean_code}' requires a minimum order of ₹{coupon.min_order_inr}.",
        )
    discount = round((subtotal_inr * coupon.discount_percent) / 100)
    return coupon, discount, coupon.description


def compute_cart_summary(
    db: Session,
    session_id: str,
    user: User | None,
    coupon_code: str | None = None,
) -> CartSummaryOut:
    """Compute cart items, discount, and exact shipping fee from a single source of truth."""
    orm_items = get_cart_items_for_owner(db, session_id, user)
    out_items: list[CartItemOut] = []
    subtotal = 0
    total_qty = 0

    for item in orm_items:
        p = item.product
        line_total = p.price_inr * item.quantity
        subtotal += line_total
        total_qty += item.quantity
        out_items.append(
            CartItemOut(
                id=item.id,
                product_id=p.id,
                name=p.name,
                slug=p.slug,
                origin=p.origin,
                net_weight_label=p.net_weight_label,
                price_inr=p.price_inr,
                image_url=p.image_url,
                image_alt=p.image_alt,
                quantity=item.quantity,
                line_total_inr=line_total,
                stock_qty=p.stock_qty,
            )
        )

    discount_inr = 0
    applied_code: str | None = None
    coupon_desc: str | None = None
    if coupon_code and subtotal > 0:
        coupon, discount_inr, coupon_desc = evaluate_coupon(db, coupon_code, subtotal)
        applied_code = coupon.code if coupon else None

    discounted_subtotal = max(0, subtotal - discount_inr)
    threshold = settings.free_shipping_threshold
    if discounted_subtotal == 0:
        shipping_inr = 0
        amount_to_free = threshold
    elif discounted_subtotal >= threshold:
        shipping_inr = 0
        amount_to_free = 0
    else:
        shipping_inr = settings.standard_shipping_fee
        amount_to_free = threshold - discounted_subtotal

    return CartSummaryOut(
        items=out_items,
        total_quantity=total_qty,
        subtotal_inr=subtotal,
        discount_inr=discount_inr,
        coupon_code=applied_code,
        coupon_description=coupon_desc,
        shipping_inr=shipping_inr,
        free_shipping_threshold=threshold,
        amount_to_free_shipping=amount_to_free,
        total_inr=discounted_subtotal + shipping_inr,
    )


@router.get("", response_model=CartSummaryOut)
def get_cart(
    coupon: str | None = Query(default=None),
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CartSummaryOut:
    """Fetch the current user's or guest session's shopping cart."""
    return compute_cart_summary(db, session_id, user, coupon_code=coupon)


@router.post("/items", response_model=CartSummaryOut, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    payload: CartItemAddIn,
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CartSummaryOut:
    """Add a product to the cart or increment its quantity."""
    product = db.get(Product, payload.product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    if product.stock_qty < payload.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {product.stock_qty} units of '{product.name}' are available.",
        )

    if user is not None:
        existing = db.scalar(
            select(CartItem).where(CartItem.user_id == user.id, CartItem.product_id == product.id)
        )
    else:
        existing = db.scalar(
            select(CartItem).where(
                CartItem.session_id == session_id,
                CartItem.user_id.is_(None),
                CartItem.product_id == product.id,
            )
        )

    if existing:
        new_qty = existing.quantity + payload.quantity
        if new_qty > product.stock_qty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot exceed available stock ({product.stock_qty}).",
            )
        existing.quantity = new_qty
    else:
        db.add(
            CartItem(
                session_id=session_id,
                user_id=user.id if user else None,
                product_id=product.id,
                quantity=payload.quantity,
            )
        )
    db.commit()
    return compute_cart_summary(db, session_id, user)


@router.patch("/items/{item_id}", response_model=CartSummaryOut)
def update_cart_item(
    item_id: int,
    payload: CartItemUpdateIn,
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CartSummaryOut:
    """Update a cart line item's quantity (0 removes the item)."""
    item = db.get(CartItem, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found.")

    owns_item = (user and item.user_id == user.id) or (not user and item.session_id == session_id)
    if not owns_item:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized for this item.")

    if payload.quantity == 0:
        db.delete(item)
    else:
        product = db.get(Product, item.product_id)
        if product and payload.quantity > product.stock_qty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Only {product.stock_qty} units available.",
            )
        item.quantity = payload.quantity
    db.commit()
    return compute_cart_summary(db, session_id, user)


@router.delete("/items/{item_id}", response_model=CartSummaryOut)
def remove_cart_item(
    item_id: int,
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CartSummaryOut:
    """Remove a single item from the cart."""
    item = db.get(CartItem, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found.")

    owns_item = (user and item.user_id == user.id) or (not user and item.session_id == session_id)
    if not owns_item:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized for this item.")

    db.delete(item)
    db.commit()
    return compute_cart_summary(db, session_id, user)


@router.delete("", response_model=CartSummaryOut)
def clear_cart(
    session_id: str = Depends(resolve_session_id),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CartSummaryOut:
    """Clear all items from the current cart."""
    for item in get_cart_items_for_owner(db, session_id, user):
        db.delete(item)
    db.commit()
    return compute_cart_summary(db, session_id, user)
