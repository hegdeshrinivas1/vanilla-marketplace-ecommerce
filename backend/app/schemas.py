"""Pydantic v2 request and response schemas."""

from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class SocialLinksOut(BaseModel):
    instagram: str
    facebook: str
    youtube: str


class StoreConfigOut(BaseModel):
    store_name: str
    store_legal_name: str
    store_tagline: str
    certification_badge: str
    project_note: str
    free_shipping_threshold: int
    standard_shipping_fee: int
    b2b_free_shipping_threshold: int
    gst_included: bool
    contact_email: str
    b2b_email: str
    social_links: SocialLinksOut


class UserRegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=180)
    phone: str = Field(default="", max_length=30)
    password: str = Field(min_length=6, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        clean = value.strip().lower()
        if "@" not in clean or "." not in clean.split("@")[-1]:
            raise ValueError("Please provide a valid email address.")
        return clean


class UserLoginIn(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    is_admin: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str
    image_url: str
    product_count: int = 0

    model_config = {"from_attributes": True}


class ReviewIn(BaseModel):
    author_name: str = Field(min_length=2, max_length=120)
    rating: int = Field(ge=1, le=5)
    title: str = Field(min_length=2, max_length=160)
    comment: str = Field(min_length=5, max_length=1500)


class ReviewOut(BaseModel):
    id: int
    author_name: str
    rating: int
    title: str
    comment: str
    verified_purchase: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    category_id: int
    category_name: str
    category_slug: str
    origin: str
    grade: str
    net_weight_label: str
    price_inr: int
    compare_at_price_inr: int | None
    discount_percent: int
    stock_qty: int
    sku: str
    short_description: str
    description: str
    usage_tips: str
    curing_notes: str
    image_url: str
    image_alt: str
    is_featured: bool
    is_bestseller: bool
    avg_rating: float
    review_count: int
    gst_included: bool


class ProductDetailOut(ProductOut):
    reviews: list[ReviewOut]


class ProductListOut(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class ProductCreateIn(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=200)
    category_id: int
    origin: str = "India"
    grade: str = "Grade A"
    net_weight_label: str = Field(min_length=1, max_length=80)
    price_inr: int = Field(gt=0)
    compare_at_price_inr: int | None = Field(default=None, gt=0)
    stock_qty: int = Field(default=25, ge=0)
    sku: str = Field(min_length=2, max_length=64)
    short_description: str = Field(min_length=5)
    description: str = Field(min_length=5)
    usage_tips: str = ""
    curing_notes: str = ""
    image_url: str = "/images/prod-vanilla-beans.png"
    image_alt: str = Field(min_length=2, max_length=255)
    is_featured: bool = False
    is_bestseller: bool = False


class ProductUpdateIn(BaseModel):
    name: str | None = None
    price_inr: int | None = Field(default=None, gt=0)
    compare_at_price_inr: int | None = None
    stock_qty: int | None = Field(default=None, ge=0)
    is_featured: bool | None = None
    is_bestseller: bool | None = None


class CartItemAddIn(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=50)


class CartItemUpdateIn(BaseModel):
    quantity: int = Field(ge=0, le=50)


class CartItemOut(BaseModel):
    id: int
    product_id: int
    name: str
    slug: str
    origin: str
    net_weight_label: str
    price_inr: int
    image_url: str
    image_alt: str
    quantity: int
    line_total_inr: int
    stock_qty: int


class CartSummaryOut(BaseModel):
    items: list[CartItemOut]
    total_quantity: int
    subtotal_inr: int
    discount_inr: int
    coupon_code: str | None
    coupon_description: str | None
    shipping_inr: int
    free_shipping_threshold: int
    amount_to_free_shipping: int
    total_inr: int


class OrderCreateIn(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    customer_email: str = Field(min_length=5, max_length=180)
    customer_phone: str = Field(min_length=8, max_length=30)
    shipping_address: str = Field(min_length=5, max_length=400)
    city: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=2, max_length=100)
    pincode: str = Field(min_length=4, max_length=12)
    payment_method: str = Field(pattern="^(upi_card|cod)$")
    coupon_code: str | None = None
    notes: str = Field(default="", max_length=500)


class OrderItemOut(BaseModel):
    product_id: int
    product_name: str
    product_slug: str
    unit_price_inr: int
    quantity: int
    line_total_inr: int

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_name: str
    customer_email: str
    customer_phone: str
    shipping_address: str
    city: str
    state: str
    pincode: str
    payment_method: str
    payment_status: str
    order_status: str
    coupon_code: str | None
    subtotal_inr: int
    discount_inr: int
    shipping_inr: int
    total_inr: int
    notes: str
    created_at: datetime
    items: list[OrderItemOut]

    model_config = {"from_attributes": True}


class OrderStatusUpdateIn(BaseModel):
    order_status: str = Field(pattern="^(confirmed|packed|shipped|delivered|cancelled)$")


class BlogPostOut(BaseModel):
    id: int
    title: str
    slug: str
    category: str
    excerpt: str
    content: str
    cover_image: str
    cover_alt: str
    author: str
    read_time_minutes: int
    published_at: str

    model_config = {"from_attributes": True}


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=180)
    phone: str = Field(default="", max_length=30)
    subject: str = Field(min_length=2, max_length=180)
    message: str = Field(min_length=10, max_length=3000)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        clean = value.strip().lower()
        if "@" not in clean or "." not in clean.split("@")[-1]:
            raise ValueError("Please provide a valid email address.")
        return clean


class ContactOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    subject: str
    message: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class RecipeProductCardOut(BaseModel):
    id: int
    name: str
    slug: str
    net_weight_label: str
    price_inr: int
    image_url: str
    image_alt: str


class RecipeOut(BaseModel):
    id: int
    title: str
    slug: str
    category: str
    prep_time: str
    churn_or_freeze_time: str
    servings: str
    difficulty: str
    featured_product_slug: str
    featured_product: RecipeProductCardOut | None = None
    image_url: str
    image_alt: str
    short_description: str
    flavor_notes: str
    ingredients: list[str]
    steps: list[str]
    chef_tips: str


class NewsletterIn(BaseModel):
    email: str = Field(min_length=5, max_length=180)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        clean = value.strip().lower()
        if "@" not in clean or "." not in clean.split("@")[-1]:
            raise ValueError("Please provide a valid email address.")
        return clean


class NewsletterOut(BaseModel):
    id: int
    email: str
    created_at: datetime
    message: str = "Subscribed successfully!"

    model_config = {"from_attributes": True}


class B2BInquiryIn(BaseModel):
    company_name: str = Field(min_length=2, max_length=160)
    contact_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=180)
    phone: str = Field(min_length=8, max_length=30)
    product_interest: str = Field(min_length=2, max_length=160)
    estimated_monthly_qty: str = Field(min_length=1, max_length=100)
    message: str = Field(default="", max_length=2000)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        clean = value.strip().lower()
        if "@" not in clean or "." not in clean.split("@")[-1]:
            raise ValueError("Please provide a valid email address.")
        return clean


class B2BInquiryOut(BaseModel):
    id: int
    company_name: str
    contact_name: str
    email: str
    phone: str
    product_interest: str
    estimated_monthly_qty: str
    message: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class RecipeProductCardOut(BaseModel):
    id: int
    name: str
    slug: str
    net_weight_label: str
    price_inr: int
    image_url: str
    image_alt: str


class RecipeOut(BaseModel):
    id: int
    title: str
    slug: str
    category: str
    prep_time: str
    churn_or_freeze_time: str
    servings: str
    difficulty: str
    featured_product_slug: str
    featured_product: RecipeProductCardOut | None = None
    image_url: str
    image_alt: str
    short_description: str
    flavor_notes: str
    ingredients: list[str]
    steps: list[str]
    chef_tips: str
