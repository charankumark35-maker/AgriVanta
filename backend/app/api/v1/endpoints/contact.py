from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import ContactMessage, User, UserRole
from app.schemas.schemas import ContactMessageCreate, ContactMessageOut
from app.api.deps import get_current_active_admin

router = APIRouter(prefix="/contact", tags=["Contact & Farmer Support"])

@router.post("/", response_model=ContactMessageOut, status_code=status.HTTP_201_CREATED)
def submit_contact_form(
    msg_in: ContactMessageCreate,
    db: Session = Depends(get_db)
):
    """
    Submits and persists a farmer contact or registration message.
    Protects against empty/spam submissions with pydantic validation.
    """
    new_message = ContactMessage(
        name=msg_in.name.strip(),
        email=msg_in.email.strip().lower(),
        subject=msg_in.subject.strip(),
        phone=msg_in.phone.strip() if msg_in.phone else None,
        farmer_type=msg_in.farmer_type.strip() if msg_in.farmer_type else "General Inquiry",
        message=msg_in.message.strip()
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message

@router.get("/messages", response_model=List[ContactMessageOut])
def get_contact_messages(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    """Admin-only view of inbound farmer inquiries."""
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()
