"""Interactive storefront concierge chatbot backed by live catalog, coupon, and order data."""

import re
from fastapi import APIRouter, Depends, Header
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.auth import get_optional_user
from app.config import settings
from app.database import get_db
from app.models import Category, Coupon, IceCreamRecipe, Order, Product, User


router = APIRouter(prefix="/api/chat", tags=["chatbot"])


class ChatRequestIn(BaseModel):
    message: str = Field(min_length=1, max_length=600)


class ChatProductCardOut(BaseModel):
    id: int
    name: str
    slug: str
    origin: str
    net_weight_label: str
    price_inr: int
    image_url: str
    image_alt: str


class ChatLinkOut(BaseModel):
    label: str
    to: str


class ChatResponseOut(BaseModel):
    reply: str
    products: list[ChatProductCardOut] = []
    links: list[ChatLinkOut] = []
    quick_replies: list[str] = []


def _to_card(product: Product) -> ChatProductCardOut:
    return ChatProductCardOut(
        id=product.id,
        name=product.name,
        slug=product.slug,
        origin=product.origin,
        net_weight_label=product.net_weight_label,
        price_inr=product.price_inr,
        image_url=product.image_url,
        image_alt=product.image_alt,
    )


@router.post("", response_model=ChatResponseOut)
def chat_concierge(
    payload: ChatRequestIn,
    x_cart_session: str | None = Header(default=None),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> ChatResponseOut:
    """Respond to storefront questions using live database catalog, coupons, and orders."""
    raw = payload.message.strip()
    text = raw.lower()
    session_id = x_cart_session.strip() if x_cart_session else ""

    # 1. Order tracking intent (e.g. VM-20261209-ABC123 or "track order")
    order_match = re.search(r"\b(VM-\d{8}-[A-Z0-9]{6})\b", raw.upper())
    if order_match:
        order_num = order_match.group(1)
        order = db.scalar(
            select(Order).options(joinedload(Order.items)).where(Order.order_number == order_num)
        )
        if order and ((user and order.user_id == user.id) or (session_id and order.session_id == session_id)):
            return ChatResponseOut(
                reply=(
                    f"Order {order.order_number} is currently **{order.order_status.upper()}** "
                    f"(Total: ₹{order.total_inr}, {len(order.items)} item(s), payment: {order.payment_status})."
                ),
                links=[ChatLinkOut(label="View Account / Orders", to="/my-account")],
                quick_replies=["Show bestsellers", "Shipping policy", "Any promo codes?"],
            )
        return ChatResponseOut(
            reply=(
                f"To protect customer privacy, please verify order {order_num} with your checkout email "
                "on our Track Order page."
            ),
            links=[ChatLinkOut(label="Track Order Page", to="/my-account")],
            quick_replies=["Shipping policy", "Browse Shop"],
        )

    if any(w in text for w in ["track", "my order", "order status", "where is my"]):
        if user:
            latest = db.scalar(
                select(Order).where(Order.user_id == user.id).order_by(Order.created_at.desc())
            )
            if latest:
                return ChatResponseOut(
                    reply=(
                        f"Your latest order **{latest.order_number}** is **{latest.order_status.upper()}** "
                        f"(Total: ₹{latest.total_inr})."
                    ),
                    links=[ChatLinkOut(label="View Full Order History", to="/my-account")],
                    quick_replies=["Browse Shop", "Any promo codes?"],
                )
        return ChatResponseOut(
            reply="You can track any order anytime using your VM-order number and checkout email on the Account & Tracking page.",
            links=[ChatLinkOut(label="Open Order Tracker", to="/my-account")],
            quick_replies=["Shipping policy", "Show Madagascar beans"],
        )

    # 2. Coupon / discount / promo code intent
    if any(w in text for w in ["coupon", "promo", "discount", "code", "offer"]):
        coupons = list(db.scalars(select(Coupon).where(Coupon.is_active.is_(True))).all())
        if coupons:
            formatted = "; ".join(f"**{c.code}** ({c.description})" for c in coupons)
            return ChatResponseOut(
                reply=f"Active promo codes you can apply in your Cart: {formatted}.",
                links=[ChatLinkOut(label="Open Cart", to="/cart"), ChatLinkOut(label="Browse Shop", to="/shop")],
                quick_replies=["Show bestsellers", "Shipping policy", "Extract vs Paste?"],
            )

    # 3. Shipping / delivery / payment / refund policy intent
    if any(w in text for w in ["ship", "delivery", "free shipping", "fee", "gst", "tax", "cod", "payment", "refund", "return"]):
        return ChatResponseOut(
            reply=(
                f"Orders of ₹{settings.free_shipping_threshold} or more qualify for **FREE pan-India delivery** "
                f"(orders below ₹{settings.free_shipping_threshold} have a flat ₹{settings.standard_shipping_fee} fee). "
                "All prices include GST, and we support UPI/Cards as well as Cash on Delivery."
            ),
            links=[
                ChatLinkOut(label="Shipping Policy", to="/shipping-policy"),
                ChatLinkOut(label="Refund & Returns", to="/refund-returns"),
            ],
            quick_replies=["Any promo codes?", "Show bestsellers", "How to store beans?"],
        )

    # 4. Wholesale / B2B intent
    if any(w in text for w in ["wholesale", "bulk", "b2b", "bakery", "cafe", "gelateria", "hotel", "kg"]):
        return ChatResponseOut(
            reply=(
                f"We supply bulk Grade A/B pods, 1L–5L extracts, and paste tubs for bakeries and cafes. "
                f"Commercial orders above ₹{settings.b2b_free_shipping_threshold} qualify for free B2B freight."
            ),
            links=[ChatLinkOut(label="Request B2B Quote", to="/b2b-wholesale")],
            quick_replies=["Show Madagascar beans", "Extract vs Paste?"],
        )

    # 4b. Ice cream & gelato recipes intent
    if any(w in text for w in ["ice cream", "icecream", "gelato", "kulfi", "recipe", "dessert"]):
        recipes = list(db.scalars(select(IceCreamRecipe).limit(3)).all())
        recipe_names = ", ".join(f"**{r.title}**" for r in recipes) if recipes else "Classic Vanilla Bean Ice Cream"
        kit_products = list(
            db.scalars(
                select(Product)
                .join(Category)
                .where(or_(Category.slug == "ice-cream-kits", Product.slug == "madagascar-vanilla-beans-2-pods"))
                .limit(3)
            ).all()
        )
        return ChatResponseOut(
            reply=(
                f"You can craft homemade gourmet ice cream right from our catalog! Try {recipe_names}. "
                "Visit our Ice Creams & Recipes page for exact measurements, temperatures, and 1-click ingredient packs."
            ),
            products=[_to_card(p) for p in kit_products],
            links=[ChatLinkOut(label="Open Ice Cream Recipes", to="/recipes"), ChatLinkOut(label="Shop Ice Cream Kits", to="/shop?category=ice-cream-kits")],
            quick_replies=["Show Madagascar beans", "Extract vs Paste?", "Any promo codes?"],
        )

    # 5. Culinary guidance / storage / comparison intent
    if any(w in text for w in ["store", "storage", "fridge", "keep", "fresh"]):
        return ChatResponseOut(
            reply=(
                "Wrap whole vanilla beans in wax paper inside an airtight glass jar in a cool, dark cupboard — "
                "never refrigerate, as cold causes sugar-like vanillin crystallization and hardens pods."
            ),
            links=[ChatLinkOut(label="Read Full FAQ", to="/faq"), ChatLinkOut(label="Shop Vanilla Beans", to="/shop?category=vanilla-beans")],
            quick_replies=["Extract vs Paste?", "Show Indian beans"],
        )

    if any(w in text for w in ["difference", "vs", "compare", "ratio", "substitute", "bake", "baking", "ice cream", "gelato", "coffee"]):
        beans_sample = list(
            db.scalars(select(Product).where(Product.is_featured.is_(True)).limit(3)).all()
        )
        return ChatResponseOut(
            reply=(
                "Quick 1:1 kitchen swap guide: **1 whole split pod = 1 tbsp Pure Extract = 1 tbsp Bean Paste = 1/2 tbsp Ground Powder**. "
                "Use whole pods or paste for gelato & custards, cold extract for cakes, and pure powder for high-heat cookies or coffee!"
            ),
            products=[_to_card(p) for p in beans_sample],
            links=[ChatLinkOut(label="Compare All Products", to="/shop")],
            quick_replies=["Show Madagascar beans", "Show Vanilla Paste", "Any promo codes?"],
        )

    # 6. Contact / human support intent
    if any(w in text for w in ["contact", "email", "support", "help", "message"]):
        return ChatResponseOut(
            reply=(
                f"You can reach our digital desk anytime at **{settings.contact_email}** or send a direct message "
                "through our online Contact Form (saved straight to our support queue)."
            ),
            links=[ChatLinkOut(label="Open Contact Form", to="/contact-us")],
            quick_replies=["Track my order", "Any promo codes?", "Show bestsellers"],
        )

    # 7. Catalog / product recommendation search
    stop_words = {
        "show", "me", "find", "looking", "for", "do", "you", "have", "any", "want", "to", "buy",
        "recommend", "suggest", "best", "selling", "bestseller", "bestsellers", "the", "a", "an",
        "some", "good", "please", "with", "in", "of", "on", "under", "price", "cost", "rupees",
    }
    tokens = [t for t in re.findall(r"[a-z0-9]+", text) if t not in stop_words and len(t) >= 2]

    matched_products: list[Product] = []
    if "bestseller" in text or "popular" in text or "favorite" in text:
        matched_products = list(
            db.scalars(select(Product).where(Product.is_bestseller.is_(True)).limit(3)).all()
        )
    elif tokens:
        filters = []
        for tok in tokens[:4]:
            pat = f"%{tok}%"
            filters.extend([
                Product.name.ilike(pat),
                Product.origin.ilike(pat),
                Product.short_description.ilike(pat),
                Category.name.ilike(pat),
            ])
        matched_products = list(
            db.scalars(select(Product).join(Category).where(or_(*filters)).limit(3)).unique().all()
        )

    if matched_products:
        return ChatResponseOut(
            reply=f"Here are {len(matched_products)} fresh picks from our live harvest catalog matching your request:",
            products=[_to_card(p) for p in matched_products],
            links=[ChatLinkOut(label="View Full Collection", to="/shop")],
            quick_replies=["Any promo codes?", "Shipping policy", "Extract vs Paste?"],
        )

    # Greeting or fallback concierge overview
    featured = list(db.scalars(select(Product).where(Product.is_bestseller.is_(True)).limit(3)).all())
    return ChatResponseOut(
        reply=(
            f"Welcome to **{settings.store_name}**! Ask me to recommend Madagascar or Indian vanilla, "
            "compare extracts vs paste, check promo codes, track an order, or calculate shipping."
        ),
        products=[_to_card(p) for p in featured],
        links=[ChatLinkOut(label="Browse Shop", to="/shop"), ChatLinkOut(label="Contact Us", to="/contact-us")],
        quick_replies=["Show Madagascar beans", "Extract vs Paste?", "Any promo codes?", "Shipping policy"],
    )
