from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.models import Product, Order, OrderItem, ProductCategory, OrderStatus, User, UserRole
from app.schemas.schemas import ProductCreate, ProductOut, OrderCreate, OrderOut
from app.api.deps import get_current_user, get_current_active_admin

router = APIRouter(prefix="/marketplace", tags=["Marketplace"])

@router.get("/products", response_model=List[ProductOut])
def get_products(
    category: Optional[ProductCategory] = Query(None, description="Filter products by category"),
    search: Optional[str] = Query(None, description="Search products by title or description"),
    db: Session = Depends(get_db)
):
    query = db.query(Product).filter(Product.is_available == True)
    if category:
        query = query.filter(Product.category == category)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(Product.name.ilike(search_term) | Product.description.ilike(search_term))
    return query.order_by(Product.id.asc()).all()

@router.get("/products/{product_id}", response_model=ProductOut)
def get_product_detail(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Allows farmers and admins to list products for sale on the AgriVanta marketplace.
    """
    product_data = product_in.model_dump()
    if not product_data.get("seller_name"):
        product_data["seller_name"] = f"{current_user.name} ({current_user.role.value.capitalize()})"
        
    new_product = Product(**product_data)
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(prod)
    db.commit()
    return None

@router.post("/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Creates an order with server-side validation:
    - Verifies product existence and active availability
    - Validates stock and reduces inventory
    - Calculates exact total amounts on the backend (never trusting frontend totals)
    """
    total_amount = 0.0
    order_items_to_create = []

    for item in order_in.items:
        prod = db.query(Product).filter(Product.id == item.product_id).first()
        if not prod:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {item.product_id} was not found."
            )
        if not prod.is_available or prod.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{prod.name}'. Available: {prod.stock_quantity}, Requested: {item.quantity}"
            )

        subtotal = round(prod.price * item.quantity, 2)
        total_amount += subtotal

        # Decrement stock
        prod.stock_quantity -= item.quantity

        order_items_to_create.append({
            "product_id": prod.id,
            "product_name": prod.name,
            "unit_price": prod.price,
            "quantity": item.quantity,
            "subtotal": subtotal
        })

    # Create master order
    new_order = Order(
        user_id=current_user.id,
        total_amount=round(total_amount, 2),
        status=OrderStatus.PENDING,
        shipping_address=order_in.shipping_address.strip(),
        contact_phone=order_in.contact_phone.strip(),
        payment_method=order_in.payment_method
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    # Create associated order items
    created_items = []
    for oi in order_items_to_create:
        item_obj = OrderItem(
            order_id=new_order.id,
            product_id=oi["product_id"],
            product_name=oi["product_name"],
            unit_price=oi["unit_price"],
            quantity=oi["quantity"],
            subtotal=oi["subtotal"]
        )
        db.add(item_obj)
        created_items.append(item_obj)

    db.commit()
    db.refresh(new_order)
    return new_order

@router.get("/orders", response_model=List[OrderOut])
def get_user_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()
    return orders

@router.get("/orders/{order_id}", response_model=OrderOut)
def get_order_detail(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.user_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    
    return order
