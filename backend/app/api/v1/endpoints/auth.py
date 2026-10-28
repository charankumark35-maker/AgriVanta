from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.models import User, UserRole
from app.schemas.schemas import UserCreate, UserLogin, UserOut, Token, UserUpdate
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if email is already registered
    existing_user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Check if phone is already registered (if provided)
    if user_in.phone:
        existing_phone = db.query(User).filter(User.phone == user_in.phone.strip()).first()
        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this phone number already exists."
            )

    # Create new user
    new_user = User(
        name=user_in.name.strip(),
        email=user_in.email.lower().strip(),
        phone=user_in.phone.strip() if user_in.phone else None,
        location=user_in.location.strip() if user_in.location else None,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role or UserRole.FARMER,
        farm_size=user_in.farm_size.strip() if user_in.farm_size else None,
        main_crops=user_in.main_crops.strip() if user_in.main_crops else None,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Generate JWT
    token_str = create_access_token(
        data={"sub": str(new_user.id), "role": new_user.role.value, "email": new_user.email}
    )

    return Token(
        access_token=token_str,
        token_type="bearer",
        user=UserOut.model_validate(new_user)
    )

@router.post("/login", response_model=Token)
def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    user = None

    # Login via email
    if user_credentials.email:
        user = db.query(User).filter(User.email == user_credentials.email.lower().strip()).first()
    # Login via phone number
    elif user_credentials.phone:
        user = db.query(User).filter(User.phone == user_credentials.phone.strip()).first()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide either email or phone number to login."
        )

    if not user or not verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect credentials. Please check your email/phone and password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account has been deactivated."
        )

    token_str = create_access_token(
        data={"sub": str(user.id), "role": user.role.value, "email": user.email}
    )

    return Token(
        access_token=token_str,
        token_type="bearer",
        user=UserOut.model_validate(user)
    )

@router.get("/me", response_model=UserOut)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=UserOut)
def update_profile(
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if user_update.name is not None:
        current_user.name = user_update.name.strip()
    if user_update.phone is not None:
        current_user.phone = user_update.phone.strip()
    if user_update.location is not None:
        current_user.location = user_update.location.strip()
    if user_update.password is not None and len(user_update.password) >= 6:
        current_user.hashed_password = get_password_hash(user_update.password)
    if user_update.farm_size is not None:
        current_user.farm_size = user_update.farm_size.strip()
    if user_update.main_crops is not None:
        current_user.main_crops = user_update.main_crops.strip()

    db.commit()
    db.refresh(current_user)
    return current_user
