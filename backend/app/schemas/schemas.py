from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models.models import UserRole, OrderStatus, PostCategory, ProductCategory

# ==================== USER / AUTH SCHEMAS ====================
class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    location: Optional[str] = Field(None, max_length=150)
    role: Optional[UserRole] = UserRole.FARMER

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=128)
    farm_size: Optional[str] = Field(None, max_length=50)
    main_crops: Optional[str] = Field(None, max_length=500)

class UserLogin(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    location: Optional[str] = Field(None, max_length=150)
    password: Optional[str] = Field(None, min_length=6)
    farm_size: Optional[str] = Field(None, max_length=50)
    main_crops: Optional[str] = Field(None, max_length=500)

class UserOut(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    farm_size: Optional[str] = None
    main_crops: Optional[str] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None


# ==================== CROP SCHEMAS ====================
class CropBase(BaseModel):
    name: str = Field(..., max_length=120)
    scientific_name: Optional[str] = Field(None, max_length=150)
    category: str = Field(..., max_length=80)
    image_url: Optional[str] = None
    soil_requirement: str
    water_requirement: str
    growing_season: str
    climate_suitability: Optional[str] = None
    farming_tips: Optional[str] = None
    planting_info: Optional[str] = None
    watering_info: Optional[str] = None
    fertilizer_info: Optional[str] = None
    pest_management_info: Optional[str] = None
    harvesting_info: Optional[str] = None
    disclaimer: Optional[str] = "Verified agronomic guidelines. Soil pH & local climate advisory recommended."

class CropCreate(CropBase):
    pass

class CropUpdate(BaseModel):
    name: Optional[str] = None
    scientific_name: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    soil_requirement: Optional[str] = None
    water_requirement: Optional[str] = None
    growing_season: Optional[str] = None
    climate_suitability: Optional[str] = None
    farming_tips: Optional[str] = None
    planting_info: Optional[str] = None
    watering_info: Optional[str] = None
    fertilizer_info: Optional[str] = None
    pest_management_info: Optional[str] = None
    harvesting_info: Optional[str] = None

class CropOut(CropBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==================== SMART FARMING & WEATHER SCHEMAS ====================
class WeatherForecastItem(BaseModel):
    day: str
    date_str: str
    temp_c: float
    rain_probability_percent: int
    condition: str
    icon: str

class FarmingRecommendations(BaseModel):
    best_irrigation_time: str
    irrigation_advisory: str
    rain_alert_level: str  # "Normal", "Advisory", "Warning"
    rain_alert_message: str
    crop_protection_suggestions: List[str]

class WeatherResponse(BaseModel):
    location: str
    temperature_c: float
    feels_like_c: float
    humidity_percent: int
    wind_speed_kmh: float
    rainfall_mm: float
    rain_probability_percent: int
    condition: str
    icon: Optional[str] = None
    farming_advisory: str
    is_live_data: bool
    source: str
    farming_recommendations: Optional[FarmingRecommendations] = None
    forecast: Optional[List[WeatherForecastItem]] = None

class CropRecommendationRequest(BaseModel):
    location: str
    season: str
    soil_type: str
    water_availability: str  # e.g. "Abundant", "Moderate", "Rainfed", "Drip Irrigation"
    temperature_c: Optional[float] = None  # Average temperature in Celsius
    farm_size_acres: Optional[float] = 1.0
    farming_type: Optional[str] = "conventional"  # conventional, organic, horticulture

class RecommendedCropItem(BaseModel):
    crop_name: str
    category: str
    suitability_score: int  # percentage 0-100
    expected_duration_days: str
    water_demand: str
    rationale: str
    recommended_practices: List[str]
    expected_yield: Optional[str] = None  # e.g. "25-30 quintals/hectare"
    fertilizer_schedule: Optional[List[str]] = None  # Fertilizer recommendations
    farming_instructions: Optional[List[str]] = None  # Step-by-step growing guide

class CropRecommendationResponse(BaseModel):
    recommendation_id: str
    input_summary: Dict[str, Any]
    recommended_crops: List[RecommendedCropItem]
    expert_notice: str = "Yield, profit, and harvest success depend heavily on microclimates, seed viability, and local weather patterns. Consult your local Krishi Vigyan Kendra (KVK) or Agronomy Extension Officer."


# ==================== AI ASSISTANT SCHEMAS ====================
class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=2000)
    language: Optional[str] = Field("en", description="Language code: en (English), te (Telugu), hi (Hindi)")
    conversation_id: Optional[str] = None

class AIChatResponse(BaseModel):
    response: str
    language: str
    conversation_id: Optional[str] = None
    provider: str
    is_live_ai: bool
    safety_disclaimer: str = "Guidance is for informational purposes. Verify chemical dosages with local licensed agronomists."


# ==================== PLANT DISEASE DETECTION SCHEMAS ====================
class DiseaseDetectionResponse(BaseModel):
    status: str  # "analyzed", "unsupported", "configured_model_missing"
    crop_identified: Optional[str] = None
    disease_name: Optional[str] = None
    confidence_percentage: Optional[float] = None
    symptoms_observed: Optional[List[str]] = None
    recommended_treatment: Optional[List[str]] = None
    organic_alternatives: Optional[List[str]] = None
    prevention_tips: Optional[List[str]] = None
    expert_advice: str


# ==================== FARMER HUB SCHEMAS ====================
class CommentCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)

class CommentOut(BaseModel):
    id: int
    post_id: int
    author_id: int
    author_name: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

class PostBase(BaseModel):
    title: str = Field(..., min_length=4, max_length=200)
    category: PostCategory = PostCategory.COMMUNITY
    content: str = Field(..., min_length=10)
    image_url: Optional[str] = None

class PostCreate(PostBase):
    pass

class PostOut(PostBase):
    id: int
    author_id: int
    author_name: str
    is_reported: bool
    created_at: datetime
    updated_at: datetime
    comments: List[CommentOut] = []

    class Config:
        from_attributes = True


# ==================== MARKETPLACE SCHEMAS ====================
class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    category: ProductCategory
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    unit: str = Field("per bag", max_length=40)
    image_url: Optional[str] = None
    stock_quantity: int = Field(0, ge=0)
    seller_name: Optional[str] = "AgriVanta Certified"
    is_available: bool = True

class ProductCreate(ProductBase):
    pass

class ProductOut(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)

class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_name: str
    unit_price: float
    quantity: int
    subtotal: float

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate] = Field(..., min_length=1)
    shipping_address: str = Field(..., min_length=5)
    contact_phone: str = Field(..., min_length=8)
    payment_method: str = Field("cash_on_delivery", description="cash_on_delivery or test_mode")

class OrderOut(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: OrderStatus
    shipping_address: str
    contact_phone: str
    payment_method: str
    payment_note: str = "Test/Pending flow. Cash on delivery or seed-station collection."
    created_at: datetime
    items: List[OrderItemOut] = []

    class Config:
        from_attributes = True


# ==================== CONTACT FORM SCHEMAS ====================
class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=150)
    phone: Optional[str] = Field(None, max_length=20)
    message: str = Field(..., min_length=10, max_length=3000)
    farmer_type: Optional[str] = Field("General Inquiry", max_length=50)

class ContactMessageOut(BaseModel):
    id: int
    name: str
    email: str
    subject: str
    phone: Optional[str]
    farmer_type: Optional[str]
    message: str
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== FARM FINANCE & EXPENSE SCHEMAS ====================
class TransactionBase(BaseModel):
    transaction_type: str = Field(..., pattern="^(expense|income)$")
    title: str = Field(..., min_length=2, max_length=200)
    amount: float = Field(..., gt=0)
    category: str = Field(..., min_length=2, max_length=50)
    transaction_date: datetime
    farm_field: Optional[str] = Field(None, max_length=100)
    associated_crop: Optional[str] = Field(None, max_length=100)
    quantity: Optional[float] = Field(None, ge=0)
    unit: Optional[str] = Field(None, max_length=30)
    vendor_buyer: Optional[str] = Field(None, max_length=150)
    payment_method: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = Field(None, max_length=1000)
    is_estimate: bool = False

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=200)
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[str] = Field(None, min_length=2, max_length=50)
    transaction_date: Optional[datetime] = None
    farm_field: Optional[str] = Field(None, max_length=100)
    associated_crop: Optional[str] = Field(None, max_length=100)
    quantity: Optional[float] = Field(None, ge=0)
    unit: Optional[str] = Field(None, max_length=30)
    vendor_buyer: Optional[str] = Field(None, max_length=150)
    payment_method: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = Field(None, max_length=1000)
    is_estimate: Optional[bool] = None

class TransactionOut(TransactionBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class BudgetBase(BaseModel):
    budget_period: str = Field(..., pattern="^(monthly|seasonal|annual)$")
    period_label: str = Field(..., min_length=2, max_length=50)
    category: Optional[str] = Field(None, max_length=50)
    associated_crop: Optional[str] = Field(None, max_length=100)
    budget_limit: float = Field(..., gt=0)
    warning_threshold_pct: float = Field(80.0, ge=10.0, le=100.0)
    notes: Optional[str] = Field(None, max_length=500)

class BudgetCreate(BudgetBase):
    pass

class BudgetUpdate(BaseModel):
    budget_limit: Optional[float] = Field(None, gt=0)
    warning_threshold_pct: Optional[float] = Field(None, ge=10.0, le=100.0)
    notes: Optional[str] = Field(None, max_length=500)

class BudgetOut(BudgetBase):
    id: int
    user_id: int
    spent_amount: float = 0.0
    remaining_amount: float = 0.0
    used_percentage: float = 0.0
    is_warning: bool = False
    is_exceeded: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

class FinancialSummary(BaseModel):
    total_income: float
    total_expense: float
    net_profit: float
    monthly_spending: float
    estimated_income: float = 0.0
    currency: str = "INR"
    currency_symbol: str = "₹"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    transaction_count: int

class CropProfitabilityItem(BaseModel):
    crop_name: str
    total_expenses: float
    total_income: float
    net_profit: float
    profit_margin_pct: float
    status: str  # "profitable", "loss", "breakeven"
    transaction_count: int

class CategoryBreakdownItem(BaseModel):
    category: str
    total_amount: float
    percentage: float
    count: int

