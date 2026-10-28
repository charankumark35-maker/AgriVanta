import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, Table, Enum
)
from sqlalchemy.orm import relationship
from app.core.database import Base

class UserRole(str, enum.Enum):
    FARMER = "farmer"
    CUSTOMER = "customer"
    ADMIN = "admin"

class PostCategory(str, enum.Enum):
    TUTORIALS = "tutorials"
    PEST_CONTROL = "pest_control"
    FERTILIZERS = "fertilizers"
    SCHEMES = "schemes"
    COMMUNITY = "community"

class ProductCategory(str, enum.Enum):
    SEEDS = "seeds"
    FERTILIZERS = "fertilizers"
    EQUIPMENT = "equipment"
    ORGANIC = "organic"

class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

# Association table for saved crops (User favorites)
saved_crops_table = Table(
    "saved_crops",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("crop_id", Integer, ForeignKey("crops.id", ondelete="CASCADE"), primary_key=True),
    Column("saved_at", DateTime, default=datetime.utcnow)
)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    phone = Column(String(30), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.FARMER, nullable=False)
    location = Column(String(150), nullable=True)
    farm_size = Column(String(50), nullable=True)  # e.g., "5 acres"
    main_crops = Column(String(500), nullable=True)  # comma-separated list of crops
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="author", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    saved_crops = relationship("Crop", secondary=saved_crops_table, back_populates="saved_by_users")
    transactions = relationship("FarmTransaction", back_populates="user", cascade="all, delete-orphan")
    budgets = relationship("FarmBudget", back_populates="user", cascade="all, delete-orphan")

class TransactionType(str, enum.Enum):
    EXPENSE = "expense"
    INCOME = "income"

class ExpenseCategory(str, enum.Enum):
    SEEDS = "seeds"
    FERTILIZERS = "fertilizers"
    PESTICIDES = "pesticides"
    LABOUR = "labour"
    IRRIGATION = "irrigation"
    FUEL_ELECTRICITY = "fuel_electricity"
    MACHINERY_EQUIPMENT = "machinery_equipment"
    EQUIPMENT_RENTAL = "equipment_rental"
    TRANSPORT = "transport"
    LAND_RENT = "land_rent"
    OTHER_EXPENSE = "other_expense"

class FarmTransaction(Base):
    __tablename__ = "farm_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    transaction_type = Column(Enum(TransactionType), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    amount = Column(Float, nullable=False)  # Always positive
    category = Column(String(50), nullable=False, index=True)  # ExpenseCategory or income category
    transaction_date = Column(DateTime, nullable=False, index=True)
    farm_field = Column(String(100), nullable=True)  # e.g., "North Field Plot A"
    associated_crop = Column(String(100), nullable=True, index=True)  # e.g., "Paddy", "Wheat", "Tomato"
    quantity = Column(Float, nullable=True)
    unit = Column(String(30), nullable=True)  # e.g., "kg", "bags", "hours", "quintals"
    vendor_buyer = Column(String(150), nullable=True)  # Vendor for expense, Buyer/Market for income
    payment_method = Column(String(50), nullable=True)  # "Cash", "UPI", "Bank Transfer", etc.
    notes = Column(Text, nullable=True)
    is_estimate = Column(Boolean, default=False, nullable=False)  # For pending/unpaid income estimates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="transactions")

class FarmBudget(Base):
    __tablename__ = "farm_budgets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    budget_period = Column(String(20), nullable=False)  # "monthly", "seasonal", "annual"
    period_label = Column(String(50), nullable=False)   # e.g. "2026-10", "Kharif 2026", "2026"
    category = Column(String(50), nullable=True)        # None for overall, or specific ExpenseCategory
    associated_crop = Column(String(100), nullable=True)# None for general, or specific crop
    budget_limit = Column(Float, nullable=False)
    warning_threshold_pct = Column(Float, default=80.0) # Warn when 80% used
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="budgets")

class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), index=True, nullable=False)
    scientific_name = Column(String(150), nullable=True)
    category = Column(String(80), index=True, nullable=False)  # 'Rice', 'Wheat', 'Vegetables', 'Fruits', 'Organic Crops'
    image_url = Column(String(500), nullable=True)
    soil_requirement = Column(Text, nullable=False)
    water_requirement = Column(Text, nullable=False)
    growing_season = Column(String(120), nullable=False)
    climate_suitability = Column(String(200), nullable=True)
    farming_tips = Column(Text, nullable=True)
    planting_info = Column(Text, nullable=True)
    watering_info = Column(Text, nullable=True)
    fertilizer_info = Column(Text, nullable=True)
    pest_management_info = Column(Text, nullable=True)
    harvesting_info = Column(Text, nullable=True)
    disclaimer = Column(String(255), default="Verified agronomic guidelines.")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    saved_by_users = relationship("User", secondary=saved_crops_table, back_populates="saved_crops")

class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True)
    author_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    category = Column(Enum(PostCategory), default=PostCategory.COMMUNITY, nullable=False)
    image_url = Column(String(500), nullable=True)
    is_reported = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    author = relationship("User", back_populates="posts")
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    post = relationship("Post", back_populates="comments")
    author = relationship("User", back_populates="comments")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), index=True, nullable=False)
    category = Column(Enum(ProductCategory), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)
    unit = Column(String(40), default="per bag")
    image_url = Column(String(500), nullable=True)
    stock_quantity = Column(Integer, default=50)
    seller_name = Column(String(100), default="AgriVanta Certified")
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(Enum(OrderStatus), default=OrderStatus.PENDING, nullable=False)
    shipping_address = Column(Text, nullable=False)
    contact_phone = Column(String(30), nullable=False)
    payment_method = Column(String(50), default="cash_on_delivery")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="RESTRICT"), nullable=False)
    product_name = Column(String(150), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    unit_price = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")

class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), nullable=False)
    subject = Column(String(150), nullable=False)
    phone = Column(String(30), nullable=True)
    farmer_type = Column(String(50), default="General Inquiry")
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class AIConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String(50), index=True, nullable=False)
    user_message = Column(Text, nullable=False)
    bot_response = Column(Text, nullable=False)
    language = Column(String(10), default="en")
    created_at = Column(DateTime, default=datetime.utcnow)
