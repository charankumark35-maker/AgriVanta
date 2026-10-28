import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.core.seed import seed_database

# Setup dedicated SQLite test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_agrivanta.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Create test tables and seed
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
db = TestingSessionLocal()
seed_database(db)
db.close()

client = TestClient(app)

# ==================== 1. SYSTEM HEALTH TEST ====================
def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "AgriVanta" in data["service"]

# ==================== 2. AUTHENTICATION TESTS ====================
def test_user_registration():
    payload = {
        "name": "Kisan Suresh",
        "email": "suresh.farmer@example.com",
        "phone": "+91 9988776655",
        "location": "Warangal, Telangana",
        "password": "StrongPassword123"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "suresh.farmer@example.com"
    assert data["user"]["name"] == "Kisan Suresh"

def test_user_duplicate_registration_fails():
    payload = {
        "name": "Duplicate User",
        "email": "suresh.farmer@example.com",
        "password": "AnotherPassword"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_user_login_success():
    payload = {
        "email": "farmer@agrivanta.com",
        "password": "Farmer@12345"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "farmer"

def test_user_login_bad_credentials():
    payload = {
        "email": "farmer@agrivanta.com",
        "password": "WrongPassword999"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401

def test_user_profile_me():
    # Login as seeded farmer
    login_resp = client.post("/api/v1/auth/login", json={"email": "farmer@agrivanta.com", "password": "Farmer@12345"})
    token = login_resp.json()["access_token"]

    response = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["email"] == "farmer@agrivanta.com"

# ==================== 3. CROP GUIDE TESTS ====================
def test_list_crops_and_filter():
    response = client.get("/api/v1/crops/")
    assert response.status_code == 200
    crops = response.json()
    assert len(crops) >= 5

    # Filter Rice
    rice_res = client.get("/api/v1/crops/?category=Rice")
    assert rice_res.status_code == 200
    rice_list = rice_res.json()
    assert any("Rice" in c["name"] for c in rice_list)

    # Search
    search_res = client.get("/api/v1/crops/?search=Tomato")
    assert search_res.status_code == 200
    assert len(search_res.json()) >= 1

def test_crop_detail():
    crops = client.get("/api/v1/crops/").json()
    first_id = crops[0]["id"]
    detail_res = client.get(f"/api/v1/crops/{first_id}")
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == first_id

# ==================== 4. SMART FARMING & WEATHER TESTS ====================
def test_weather_endpoint():
    response = client.get("/api/v1/smart-farming/weather?location=Hyderabad")
    assert response.status_code == 200
    data = response.json()
    assert "temperature_c" in data
    assert "farming_advisory" in data

def test_ai_crop_recommendation():
    payload = {
        "location": "Warangal",
        "season": "Kharif",
        "soil_type": "Clay loam",
        "water_availability": "Moderate",
        "farm_size_acres": 3.5,
        "farming_type": "conventional"
    }
    response = client.post("/api/v1/smart-farming/crop-recommendations", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["recommended_crops"]) >= 1
    assert "suitability_score" in data["recommended_crops"][0]

# ==================== 5. AI FARMING ASSISTANT TESTS ====================
def test_ai_chat_assistant_multilingual():
    # English
    en_res = client.post("/api/v1/ai-assistant/chat", json={"message": "How do I control whiteflies?", "language": "en"})
    assert en_res.status_code == 200
    assert len(en_res.json()["response"]) > 10

    # Telugu
    te_res = client.post("/api/v1/ai-assistant/chat", json={"message": "ఎరువుల యాజమాన్యం ఎలా చేయాలి?", "language": "te"})
    assert te_res.status_code == 200
    assert len(te_res.json()["response"]) > 10

# ==================== 6. PLANT DISEASE DETECTION TESTS ====================
def test_disease_detection_validation():
    # Test valid image payload (synthesizing minimal bytes with image/jpeg mime)
    fake_image_bytes = b"\xff\xd8\xff\xe0\x00\x10JFIF" + b"\x00" * 200
    response = client.post(
        "/api/v1/disease-detection/diagnose",
        files={"image": ("test_leaf.jpg", fake_image_bytes, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert "status" in data

# ==================== 7. FARMER HUB TESTS ====================
def test_farmer_hub_feed_and_posts():
    # Login farmer
    login_resp = client.post("/api/v1/auth/login", json={"email": "farmer@agrivanta.com", "password": "Farmer@12345"})
    token = login_resp.json()["access_token"]

    # Read posts
    posts_res = client.get("/api/v1/hub/posts")
    assert posts_res.status_code == 200
    assert len(posts_res.json()) >= 1

    # Create post
    new_post_payload = {
        "title": "Bio-fertilizer trial on wheat crop",
        "category": "fertilizers",
        "content": "Applied Azotobacter culture at seed sowing and saw strong root branching."
    }
    create_res = client.post("/api/v1/hub/posts", json=new_post_payload, headers={"Authorization": f"Bearer {token}"})
    assert create_res.status_code == 201
    created_id = create_res.json()["id"]

    # Comment on post
    comment_res = client.post(
        f"/api/v1/hub/posts/{created_id}/comments",
        json={"content": "Great results! Where did you purchase the bio-fertilizer?"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert comment_res.status_code == 201

# ==================== 8. MARKETPLACE & ORDER VALIDATION TESTS ====================
def test_marketplace_catalog_and_order_checkout():
    # Login farmer
    login_resp = client.post("/api/v1/auth/login", json={"email": "farmer@agrivanta.com", "password": "Farmer@12345"})
    token = login_resp.json()["access_token"]

    # Catalog
    prods_res = client.get("/api/v1/marketplace/products")
    assert prods_res.status_code == 200
    products = prods_res.json()
    assert len(products) >= 1
    first_product = products[0]

    # Checkout Order
    order_payload = {
        "items": [
            {"product_id": first_product["id"], "quantity": 2}
        ],
        "shipping_address": "Farm Plot #42, Green Valley Rural Post, Andhra Pradesh",
        "contact_phone": "+91 9123456789",
        "payment_method": "cash_on_delivery"
    }
    order_res = client.post("/api/v1/marketplace/orders", json=order_payload, headers={"Authorization": f"Bearer {token}"})
    assert order_res.status_code == 201
    order_data = order_res.json()
    assert order_data["total_amount"] == round(first_product["price"] * 2, 2)
    assert order_data["status"] == "pending"

# ==================== 9. CONTACT FORM TESTS ====================
def test_contact_form_submission():
    payload = {
        "name": "Ananya Sharma",
        "email": "ananya@example.com",
        "subject": "Soil Testing Kit Inquiry",
        "phone": "+91 9876543210",
        "farmer_type": "Organic Farmer",
        "message": "I would like to order 10 IoT soil sensors for our cooperative farm cluster."
    }
    response = client.post("/api/v1/contact/", json=payload)
    assert response.status_code == 201
    assert response.json()["subject"] == "Soil Testing Kit Inquiry"
