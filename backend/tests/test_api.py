"""Comprehensive FastAPI test suite verifying catalog, cart, shipping, orders, auth, forms, and admin."""

import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.database import Base, get_db
from app.main import app
from app.seed import seed_database


@pytest.fixture()
def client():
    """Provide an isolated temporary SQLite database per test run."""
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = Path(tmpdir) / "test.db"
        test_engine = create_engine(f"sqlite:///{db_path.as_posix()}", connect_args={"check_same_thread": False})
        TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
        Base.metadata.create_all(bind=test_engine)

        db = TestSessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()

        def override_get_db():
            session = TestSessionLocal()
            try:
                yield session
            finally:
                session.close()

        app.dependency_overrides[get_db] = override_get_db
        with TestClient(app) as c:
            yield c
        app.dependency_overrides.clear()
        test_engine.dispose()


def test_store_config_single_source_of_truth(client: TestClient):
    res = client.get("/api/store/config")
    assert res.status_code == 200
    data = res.json()
    assert data["store_name"] == "Vanilla Marketplace"
    assert data["free_shipping_threshold"] == settings.free_shipping_threshold
    assert "store_address" not in data
    assert "contact_phone" not in data
    assert "whatsapp_number" not in data
    assert data["social_links"]["youtube"].startswith("https://")
    assert data["social_links"]["facebook"].startswith("https://")
    assert data["social_links"]["instagram"].startswith("https://")


def test_catalog_filtering_search_and_reviews(client: TestClient):
    cats = client.get("/api/categories")
    assert cats.status_code == 200
    cat_list = cats.json()
    assert len(cat_list) == 9
    assert all(c["product_count"] > 0 for c in cat_list)

    prods = client.get("/api/products?category=vanilla-beans&origin=Madagascar&sort=price_asc")
    assert prods.status_code == 200
    items = prods.json()["items"]
    assert len(items) == 3
    assert items[0]["price_inr"] <= items[1]["price_inr"] <= items[2]["price_inr"]

    slug = items[0]["slug"]
    detail = client.get(f"/api/products/{slug}")
    assert detail.status_code == 200
    assert detail.json()["gst_included"] is True

    rev = client.post(
        f"/api/products/{slug}/reviews",
        json={
            "author_name": "Karan Verma",
            "rating": 5,
            "title": "Fresh and aromatic",
            "comment": "Arrived vacuum sealed and wonderfully moist.",
        },
    )
    assert rev.status_code == 201
    assert rev.json()["author_name"] == "Karan Verma"


def test_cart_shipping_threshold_coupon_and_checkout(client: TestClient):
    headers = {"x-cart-session": "pytest-session-1"}
    prods = client.get("/api/products").json()["items"]
    cheap_item = next(p for p in prods if p["price_inr"] < settings.free_shipping_threshold)

    # Below threshold -> charges standard shipping fee
    add_res = client.post(
        "/api/cart/items",
        headers=headers,
        json={"product_id": cheap_item["id"], "quantity": 1},
    )
    assert add_res.status_code == 201
    cart = add_res.json()
    assert cart["subtotal_inr"] == cheap_item["price_inr"]
    assert cart["shipping_inr"] == settings.standard_shipping_fee
    assert cart["amount_to_free_shipping"] == settings.free_shipping_threshold - cheap_item["price_inr"]

    # Above threshold -> free shipping + valid coupon
    expensive_item = next(p for p in prods if p["price_inr"] >= 600)
    add_res2 = client.post(
        "/api/cart/items",
        headers=headers,
        json={"product_id": expensive_item["id"], "quantity": 1},
    )
    assert add_res2.status_code == 201
    cart2 = client.get("/api/cart?coupon=VANILLA10", headers=headers).json()
    assert cart2["coupon_code"] == "VANILLA10"
    assert cart2["discount_inr"] > 0
    assert cart2["shipping_inr"] == 0

    # Place order
    order_res = client.post(
        "/api/orders",
        headers=headers,
        json={
            "customer_name": "Asha Hegde",
            "customer_email": "asha@example.com",
            "customer_phone": "9876543210",
            "shipping_address": "42 Rose Garden Road",
            "city": "Bengaluru",
            "state": "Karnataka",
            "pincode": "560001",
            "payment_method": "upi_card",
            "coupon_code": "VANILLA10",
        },
    )
    assert order_res.status_code == 201
    order = order_res.json()
    assert order["order_number"].startswith("VM-")
    assert order["payment_status"] == "paid"
    assert len(order["items"]) == 2

    # Cart cleared after order
    after_cart = client.get("/api/cart", headers=headers).json()
    assert after_cart["total_quantity"] == 0

    # Track order
    track_res = client.get(f"/api/orders/track/{order['order_number']}?email=asha@example.com")
    assert track_res.status_code == 200
    assert track_res.json()["total_inr"] == order["total_inr"]


def test_contact_newsletter_b2b_and_blog(client: TestClient):
    contact = client.post(
        "/api/contact",
        json={
            "name": "Devika Rao",
            "email": "devika@example.com",
            "phone": "9812345678",
            "subject": "Pod length inquiry",
            "message": "Are the Madagascar Grade A pods longer than 16 cm?",
        },
    )
    assert contact.status_code == 201
    assert contact.json()["status"] == "new"

    news1 = client.post("/api/newsletter", json={"email": "baker@example.com"})
    assert news1.status_code == 201
    news2 = client.post("/api/newsletter", json={"email": "baker@example.com"})
    assert news2.status_code == 201
    assert "already subscribed" in news2.json()["message"].lower()

    b2b = client.post(
        "/api/b2b",
        json={
            "company_name": "Artisan Gelato Co",
            "contact_name": "Vikram",
            "email": "procurement@gelato.example",
            "phone": "9988776655",
            "product_interest": "Vanilla Bean Paste",
            "estimated_monthly_qty": "25 kg",
            "message": "Need COA and wholesale pricing.",
        },
    )
    assert b2b.status_code == 201

    blog = client.get("/api/blog")
    assert blog.status_code == 200
    assert len(blog.json()) >= 4


def test_auth_and_admin_endpoints(client: TestClient):
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Megha Joshi",
            "email": "megha@example.com",
            "phone": "9000011111",
            "password": "Password123",
        },
    )
    assert reg.status_code == 201
    cust_token = reg.json()["access_token"]

    # Non-admin denied admin overview
    forbidden = client.get("/api/admin/overview", headers={"Authorization": f"Bearer {cust_token}"})
    assert forbidden.status_code == 403

    # Admin login succeeds
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@vanillamarketplace.in", "password": "Admin@1234"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["access_token"]
    ov = client.get("/api/admin/overview", headers={"Authorization": f"Bearer {admin_token}"})
    assert ov.status_code == 200
    assert ov.json()["products"] == 20


def test_chatbot_concierge_and_ice_cream_recipes(client: TestClient):
    res_recipes = client.get("/api/recipes")
    assert res_recipes.status_code == 200
    recipes = res_recipes.json()
    assert len(recipes) == 5
    assert len(recipes[0]["ingredients"]) >= 4
    assert len(recipes[0]["steps"]) >= 4
    assert recipes[0]["featured_product"] is not None

    detail = client.get(f"/api/recipes/{recipes[0]['slug']}")
    assert detail.status_code == 200

    res_beans = client.post("/api/chat", json={"message": "Show me Madagascar vanilla beans"})
    assert res_beans.status_code == 200
    data_beans = res_beans.json()
    assert len(data_beans["products"]) >= 1
    assert any("Madagascar" in p["name"] for p in data_beans["products"])

    res_ice = client.post("/api/chat", json={"message": "How do I make vanilla ice cream?"})
    assert res_ice.status_code == 200
    assert any(l["to"] == "/recipes" for l in res_ice.json()["links"])

    res_coupon = client.post("/api/chat", json={"message": "Any promo codes available?"})
    assert res_coupon.status_code == 200
    assert "VANILLA10" in res_coupon.json()["reply"]

    res_ship = client.post("/api/chat", json={"message": "What is the free shipping threshold?"})
    assert res_ship.status_code == 200
    assert str(settings.free_shipping_threshold) in res_ship.json()["reply"]


def test_unified_spa_serving_and_api_404(client: TestClient):
    from app.main import FRONTEND_DIST

    bad_api = client.get("/api/does-not-exist")
    assert bad_api.status_code == 404

    if (FRONTEND_DIST / "index.html").is_file():
        home = client.get("/")
        assert home.status_code == 200
        assert "text/html" in home.headers["content-type"]

        spa_route = client.get("/recipes")
        assert spa_route.status_code == 200
        assert "text/html" in spa_route.headers["content-type"]

        img = client.get("/images/ice-cream-vanilla-bean.jpg")
        assert img.status_code == 200
        assert img.headers["content-type"].startswith("image/")
