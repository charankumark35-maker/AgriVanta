from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app.core.database import get_db
from app.models.models import Crop, User
from app.schemas.schemas import CropCreate, CropUpdate, CropOut
from app.api.deps import get_current_user, get_current_active_admin

router = APIRouter(prefix="/crops", tags=["Crop Guide"])

@router.get("/", response_model=List[CropOut])
def list_crops(
    category: Optional[str] = Query(None, description="Filter by crop category (Rice, Wheat, Vegetables, Fruits, Organic Crops)"),
    season: Optional[str] = Query(None, description="Filter by season (Kharif, Rabi, Zaid, Year-round)"),
    search: Optional[str] = Query(None, description="Search by crop name or scientific name"),
    soil_type: Optional[str] = Query(None, description="Filter by soil requirement match"),
    db: Session = Depends(get_db)
):
    query = db.query(Crop)

    if category:
        query = query.filter(Crop.category.ilike(f"%{category.strip()}%"))
    if season:
        query = query.filter(Crop.growing_season.ilike(f"%{season.strip()}%"))
    if soil_type:
        query = query.filter(Crop.soil_requirement.ilike(f"%{soil_type.strip()}%"))
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Crop.name.ilike(search_term),
                Crop.scientific_name.ilike(search_term),
                Crop.farming_tips.ilike(search_term)
            )
        )

    return query.order_by(Crop.id.asc()).all()

@router.get("/{crop_id}", response_model=CropOut)
def get_crop_detail(crop_id: int, db: Session = Depends(get_db)):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Crop with ID {crop_id} not found."
        )
    return crop

@router.post("/", response_model=CropOut, status_code=status.HTTP_201_CREATED)
def create_crop(
    crop_in: CropCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    new_crop = Crop(**crop_in.model_dump())
    db.add(new_crop)
    db.commit()
    db.refresh(new_crop)
    return new_crop

@router.put("/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    crop_in: CropUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")

    update_data = crop_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(crop, field, value)

    db.commit()
    db.refresh(crop)
    return crop

@router.delete("/{crop_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_active_admin)
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    db.delete(crop)
    db.commit()
    return None

@router.post("/{crop_id}/save")
def toggle_save_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")

    if crop in current_user.saved_crops:
        current_user.saved_crops.remove(crop)
        saved = False
        msg = "Crop removed from your saved list."
    else:
        current_user.saved_crops.append(crop)
        saved = True
        msg = "Crop successfully saved to your farmer profile."

    db.commit()
    return {"saved": saved, "message": msg, "crop_id": crop_id}

@router.get("/user/saved", response_model=List[CropOut])
def get_user_saved_crops(
    current_user: User = Depends(get_current_user)
):
    return current_user.saved_crops
